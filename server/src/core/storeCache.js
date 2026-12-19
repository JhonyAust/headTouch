/**
 * Public catalogue responses are identical for every shopper, so they are kept in memory and sent
 * with edge-cache headers. Any change to the catalogue calls clearStoreCache(); the CDN copy then
 * expires on its own within EDGE_SECONDS.
 */
const TTL_MS = 60_000;
const MAX_ENTRIES = 500;
const EDGE_SECONDS = 30;
const EDGE_HEADER = `public, max-age=0, s-maxage=${EDGE_SECONDS}, stale-while-revalidate=600`;

const entries = new Map();
const pending = new Map();
let generation = 0;

function clearStoreCache() {
  entries.clear();
  pending.clear();
  generation += 1;
}

async function load(key, loader) {
  const hit = entries.get(key);
  if (hit && Date.now() - hit.at < TTL_MS) return hit.body;
  if (pending.has(key)) return pending.get(key); // many visitors at once share one query

  const startedAt = generation;
  const job = (async () => {
    const body = JSON.stringify(await loader());
    if (startedAt === generation) {
      if (entries.size >= MAX_ENTRIES) entries.delete(entries.keys().next().value);
      entries.set(key, { at: Date.now(), body });
    }
    return body;
  })().finally(() => {
    if (pending.get(key) === job) pending.delete(key);
  });
  pending.set(key, job);
  return job;
}

/** Route handler for a cached public GET. `keyOf` must cover everything the loader reads. */
const cached = (keyOf, loader) => async (req, res, next) => {
  try {
    const body = await load(keyOf(req), () => loader(req));
    res.set("Cache-Control", EDGE_HEADER).type("json").send(body);
  } catch (error) {
    next(error);
  }
};

module.exports = { cached, clearStoreCache };
