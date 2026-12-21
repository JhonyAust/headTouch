const crypto = require("crypto");
const env = require("../config/env");
const { HttpError } = require("../core/errors");

const digest = (value) => crypto.createHash("sha256").update(String(value)).digest();
// Comparing fixed-length digests takes the same time whatever the key, so it cannot be guessed bit by bit.
const keys = env.partnerKeys.map(({ name, key }) => ({ name, digest: digest(key) }));

/**
 * Partner sites send their secret key as `X-Api-Key: <key>` (or `Authorization: Bearer <key>`).
 * The key belongs on the partner's server only, never in a web page.
 */
function requirePartner(req, _res, next) {
  const sent = req.get("x-api-key") || (req.get("authorization") || "").replace(/^Bearer\s+/i, "");
  if (!sent) return next(new HttpError(401, "Missing API key"));
  const given = digest(sent);
  const match = keys.find((entry) => crypto.timingSafeEqual(entry.digest, given));
  if (!match) return next(new HttpError(401, "Invalid API key"));
  req.partner = match.name;
  return next();
}

module.exports = { requirePartner };
