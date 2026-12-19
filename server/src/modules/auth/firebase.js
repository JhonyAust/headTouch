const jwt = require("jsonwebtoken");
const env = require("../../config/env");
const { unauthorized } = require("../../core/errors");

const CERTS_URL = "https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com";
let certs = { expires: 0, keys: {} };

async function getCerts() {
  if (Date.now() < certs.expires) return certs.keys;
  const response = await fetch(CERTS_URL, { signal: AbortSignal.timeout(10_000) });
  if (!response.ok) throw new Error(`Google certificates: HTTP ${response.status}`);
  const maxAge = Number(/max-age=(\d+)/.exec(response.headers.get("cache-control") || "")?.[1] || 3600);
  certs = { expires: Date.now() + maxAge * 1000, keys: await response.json() };
  return certs.keys;
}

/** Proves with Google's signature that the visitor owns the email address they are signing in with. */
async function verifyFirebaseToken(idToken) {
  const invalid = unauthorized("Google sign-in could not be verified. Please refresh the page and try again.");
  const kid = typeof idToken === "string" && jwt.decode(idToken, { complete: true })?.header?.kid;
  if (!kid) throw invalid;
  const cert = (await getCerts())[kid];
  if (!cert) throw invalid;
  let payload;
  try {
    payload = jwt.verify(idToken, cert, {
      algorithms: ["RS256"],
      audience: env.firebaseProjectId,
      issuer: `https://securetoken.google.com/${env.firebaseProjectId}`,
    });
  } catch {
    throw invalid;
  }
  if (!payload.email || !payload.email_verified) throw invalid;
  return { email: payload.email, name: payload.name };
}

module.exports = { verifyFirebaseToken };
