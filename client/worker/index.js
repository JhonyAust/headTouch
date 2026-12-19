/**
 * Cloudflare Worker in front of the website.
 *
 * Page files are served by Cloudflare itself (see "assets" in wrangler.jsonc). Only /api/* reaches
 * this code. Public catalogue answers are kept in the edge cache, so shoppers get them from a nearby
 * city even when the API server is slow, restarting or asleep:
 *   up to FRESH old    sent from the edge
 *   up to STALE old    sent from the edge, and refreshed in the background
 *   older than that    asked from the API, with the old copy as a fallback if it does not answer
 *
 * A timer ("triggers" in wrangler.jsonc) also calls the API every 10 minutes, so Render does not put
 * it to sleep. A sleeping API would make the next sign-in or order wait for it to start.
 */
const FRESH = 30;
const STALE = 60 * 60;
const KEEP = 7 * 24 * 60 * 60;
const PATIENCE_MS = 4000;

const PUBLIC_ROUTES = [/^\/api\/shop\/products\/get(\/[a-f0-9]{24})?$/, /^\/api\/shop\/search\/[^/]+$/, /^\/api\/shop\/review\/[a-f0-9]{24}$/, /^\/api\/common\/feature\/get$/, /^\/api\/common\/settings$/];
const QUERY_KEYS = ["category", "brand", "sortBy"];
const STORED_AT = "x-stored-at";

/** Unknown parameters (fbclid, utm_…) are dropped, so they cannot fill the cache with copies. */
function cacheKeyFor(url) {
  const key = new URL(url.pathname, url.origin);
  for (const name of QUERY_KEYS) if (url.searchParams.has(name)) key.searchParams.set(name, url.searchParams.get(name));
  return key;
}

function forVisitor(response, state) {
  const headers = new Headers(response.headers);
  headers.delete(STORED_AT);
  headers.set("cache-control", "public, max-age=0, must-revalidate");
  headers.set("x-edge-cache", state);
  return new Response(response.body, { status: response.status, headers });
}

async function fetchAndStore(key, apiOrigin) {
  const response = await fetch(apiOrigin + key.pathname + key.search, { headers: { accept: "application/json" } });
  if (response.status !== 200 || !response.headers.get("content-type")?.includes("json")) return response;
  const headers = new Headers({
    "content-type": response.headers.get("content-type"),
    "cache-control": `public, max-age=${KEEP}`,
    [STORED_AT]: String(Date.now()),
  });
  const stored = new Response(await response.arrayBuffer(), { headers });
  await caches.default.put(key, stored.clone());
  return stored;
}

async function catalogue(url, apiOrigin, ctx) {
  const key = cacheKeyFor(url);
  const copy = await caches.default.match(key);
  const age = copy ? (Date.now() - Number(copy.headers.get(STORED_AT))) / 1000 : Infinity;
  if (age < FRESH) return forVisitor(copy, "fresh");

  const update = fetchAndStore(key, apiOrigin);
  if (!copy) return forVisitor(await update, "miss");

  ctx.waitUntil(update.catch(() => {}));
  if (age < STALE) return forVisitor(copy, "stale");

  const patience = new Promise((resolve) => setTimeout(resolve, PATIENCE_MS, null));
  const updated = await Promise.race([update.catch(() => null), patience]);
  return updated?.status === 200 ? forVisitor(updated, "updated") : forVisitor(copy, "stale");
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const apiOrigin = env.API_ORIGIN.replace(/\/+$/, "");
    try {
      if (request.method === "GET" && PUBLIC_ROUTES.some((route) => route.test(url.pathname))) {
        return await catalogue(url, apiOrigin, ctx);
      }
      return await fetch(new Request(apiOrigin + url.pathname + url.search, request));
    } catch {
      return Response.json({ success: false, message: "The store is not reachable right now. Please try again." }, { status: 502 });
    }
  },

  async scheduled(_event, env, ctx) {
    ctx.waitUntil(fetch(`${env.API_ORIGIN.replace(/\/+$/, "")}/api/health`).catch(() => {}));
  },
};
