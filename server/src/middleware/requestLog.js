const crypto = require("crypto");
const { logger } = require("../core/logger");

const log = logger("http");
const QUIET = new Set(["/api/health", "/api/ready"]);
const SLOW_MS = 1500;

/**
 * Gives every request an id (sent back as X-Request-Id and included in error replies) and logs
 * one line when it finishes, so a customer's problem can be found in the logs by that id.
 */
function requestLog(req, res, next) {
  const started = process.hrtime.bigint();
  req.id = req.get("x-request-id")?.slice(0, 64) || req.get("cf-ray") || crypto.randomUUID();
  res.set("X-Request-Id", req.id);

  res.on("finish", () => {
    if (QUIET.has(req.path) && res.statusCode < 400) return;
    const ms = Math.round(Number(process.hrtime.bigint() - started) / 1e6);
    const fields = { id: req.id, method: req.method, path: req.originalUrl.split("?")[0], status: res.statusCode, ms };
    if (res.statusCode >= 500) log.error("request failed", fields);
    else if (ms > SLOW_MS) log.warn("slow request", fields);
    else log.info("request", fields);
  });
  next();
}

module.exports = { requestLog };
