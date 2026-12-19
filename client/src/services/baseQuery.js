import { fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export const API_URL = (import.meta.env.VITE_API_BASE_URL || "http://localhost:5000").replace(/\/+$/, "");

/** Private requests go straight to the API and carry the session cookie. */
const privateQuery = fetchBaseQuery({ baseUrl: API_URL, credentials: "include", timeout: 45_000 });

/** Public catalogue requests use this website's own address, where the CDN answers from its edge cache. */
const edgeQuery = fetchBaseQuery({ baseUrl: window.location.origin, credentials: "omit", timeout: 20_000 });
const directQuery = fetchBaseQuery({ baseUrl: API_URL, credentials: "omit", timeout: 45_000 });

async function publicQuery(url, api, extra) {
  const early = window.__early?.[url]; // started by index.html before this code had loaded
  if (early) {
    delete window.__early[url];
    const data = await early.catch(() => null);
    if (data?.success) return { data };
  }
  const result = await edgeQuery(url, api, extra);
  const status = result.error?.status;
  const unreachable = result.error && (typeof status !== "number" || status >= 500);
  return unreachable ? directQuery(url, api, extra) : result;
}

export function baseQuery(args, api, extra) {
  if (args?.public) return publicQuery(args.url, api, extra);
  return privateQuery(args, api, extra);
}

export function errorMessage(error, fallback = "Something went wrong. Please try again.") {
  if (error?.data?.message) return error.data.message;
  if (error?.status === "FETCH_ERROR" || error?.status === "TIMEOUT_ERROR") {
    return "Could not reach the store. Please check your connection and try again.";
  }
  return fallback;
}
