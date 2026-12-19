/**
 * Keeps the last catalogue answer in the browser, so a returning visitor sees products at once
 * while fresh data loads. Storage can be blocked or full (Safari private mode), so failures are ignored.
 */
const PREFIX = "ht:v2:";
const memory = new Map();

export function readSaved(key) {
  if (!memory.has(key)) {
    let value;
    try {
      value = JSON.parse(localStorage.getItem(PREFIX + key)) ?? undefined;
    } catch {
      value = undefined;
    }
    memory.set(key, value);
  }
  return memory.get(key);
}

export function save(key, value) {
  memory.set(key, value);
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    /* storage is optional */
  }
}
