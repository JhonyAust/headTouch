const http = require("http");
const mongoose = require("mongoose");
const env = require("./config/env");
const { connectDb } = require("./config/db");
const { createApp } = require("./app");
const { logger } = require("./core/logger");
const { startRealtime } = require("./realtime/socket");

const log = logger("server");

// Without a database there is nothing useful to serve, so say exactly what is missing and stop.
if (!env.mongoUri) {
  log.error("MONGO is not set. Add it in Render > Environment (or server/.env on your computer).");
  process.exit(1);
}
if (env.isProd && !process.env.JWT_SECRET) log.warn("JWT_SECRET is missing in production: every restart signs everyone out.");

const server = http.createServer(createApp());
// Longer than the proxy's keep-alive, so it never reuses a connection we have just closed.
server.keepAliveTimeout = 65_000;
server.headersTimeout = 70_000;
const io = startRealtime(server);

server.listen(env.port, () => {
  log.info("listening", { port: env.port, production: env.isProd, origins: env.corsOrigins.length });
  if (env.missingR2.length) {
    log.warn(`Cloudflare R2 is not configured. ${env.isProd ? "Image uploads are off." : "Using local files."}`, { missing: env.missingR2 });
  }
});

connectDb()
  .then(({ name }) => log.info("database connected", { name }))
  .catch((error) => {
    log.error("could not connect to the database", { error });
    process.exit(1); // the host restarts the service, which tries again
  });

let closing = false;
function shutDown(signal, code = 0) {
  if (closing) return;
  closing = true;
  log.info("shutting down", { signal });
  setTimeout(() => process.exit(1), 10_000).unref();
  // io.close also closes the HTTP server: no new requests, current ones finish, then the database closes.
  io.close(async () => {
    await mongoose.disconnect().catch(() => {});
    process.exit(code);
  });
  server.closeIdleConnections?.();
}
process.on("SIGTERM", () => shutDown("SIGTERM"));
process.on("SIGINT", () => shutDown("SIGINT"));

// A forgotten promise is logged and the server keeps going; a thrown error leaves the process
// in an unknown state, so it is logged and the host starts a clean one.
process.on("unhandledRejection", (reason) => log.error("unhandled promise rejection", { error: reason }));
process.on("uncaughtException", (error) => {
  log.error("uncaught exception", { error });
  shutDown("uncaughtException", 1);
});
