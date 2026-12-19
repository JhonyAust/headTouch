const mongoose = require("mongoose");
const env = require("./env");
const { logger } = require("../core/logger");

const log = logger("db");

mongoose.connection.on("disconnected", () => log.warn("disconnected"));
mongoose.connection.on("reconnected", () => log.info("reconnected"));

/** Keeps a few warm connections so requests never wait for a new TLS handshake with Atlas. */
async function connectDb(uri = env.mongoUri) {
  if (!uri) throw new Error("MONGO is not set");
  await mongoose.connect(uri, {
    minPoolSize: 2,
    maxPoolSize: 20,
    serverSelectionTimeoutMS: 15_000,
  });
  return mongoose.connection;
}

module.exports = { connectDb };
