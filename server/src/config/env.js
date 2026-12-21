const crypto = require("crypto");
const path = require("path");
const { logger } = require("../core/logger");

require("dotenv").config({ path: path.join(__dirname, "../../.env") });

const isProd = process.env.NODE_ENV === "production" || Boolean(process.env.RENDER);
const isTest = process.env.NODE_ENV === "test";

const trimSlash = (value = "") => value.trim().replace(/\/+$/, "");
const list = (value = "") => value.split(",").map((item) => trimSlash(item)).filter(Boolean);

function resolveJwtSecret() {
  if (process.env.JWT_SECRET) return process.env.JWT_SECRET;
  logger("env").warn("JWT_SECRET is not set. Using a temporary secret: everyone is signed out on each restart.");
  return crypto.randomBytes(48).toString("hex");
}

const r2 = {
  endpoint:
    trimSlash(process.env.R2_ENDPOINT) ||
    (process.env.R2_ACCOUNT_ID ? `https://${process.env.R2_ACCOUNT_ID.trim()}.r2.cloudflarestorage.com` : ""),
  accessKeyId: (process.env.R2_ACCESS_KEY_ID || "").trim(),
  secretAccessKey: (process.env.R2_SECRET_ACCESS_KEY || "").trim(),
  bucket: (process.env.R2_BUCKET || "").trim(),
  publicUrl: trimSlash(process.env.R2_PUBLIC_URL),
};
const missingR2 = Object.entries({
  "R2_ACCOUNT_ID (or R2_ENDPOINT)": r2.endpoint,
  R2_ACCESS_KEY_ID: r2.accessKeyId,
  R2_SECRET_ACCESS_KEY: r2.secretAccessKey,
  R2_BUCKET: r2.bucket,
  R2_PUBLIC_URL: r2.publicUrl,
})
  .filter(([, value]) => !value)
  .map(([key]) => key);

/** "sperolife=<secret>,shop2=<secret>". Keys shorter than 32 characters are ignored as unsafe. */
const partnerKeys = (process.env.PARTNER_KEYS || "")
  .split(",")
  .map((entry) => entry.trim().split("="))
  .filter(([name, key]) => /^[a-z0-9-]{2,30}$/.test(name || "") && (key || "").length >= 32)
  .map(([name, key]) => ({ name, key }));

module.exports = {
  isProd,
  isTest,
  port: Number(process.env.PORT) || 5000,
  mongoUri: process.env.MONGO || process.env.MONGODB_URI || "",
  jwtSecret: resolveJwtSecret(),
  sessionDays: Number(process.env.SESSION_DAYS) || 7,
  clientUrl: trimSlash(process.env.CLIENT_URL) || "https://www.headtouchbd.com",
  corsOrigins: [
    ...new Set([
      "https://headtouchbd.com",
      "https://www.headtouchbd.com",
      ...list(process.env.CLIENT_URL),
      ...list(process.env.CORS_ORIGINS),
      ...(isProd ? [] : ["http://localhost:5173", "http://localhost:4173"]),
    ]),
  ],
  firebaseProjectId: process.env.FIREBASE_PROJECT_ID || "headtouch",
  brevo: {
    apiKey: process.env.BREVO_API_KEY || "",
    sender: process.env.BREVO_SENDER_EMAIL || "headtouchbd@gmail.com",
  },
  r2,
  missingR2,
  maxUploadMb: Number(process.env.MAX_UPLOAD_MB) || 12,
  partnerKeys,
};
