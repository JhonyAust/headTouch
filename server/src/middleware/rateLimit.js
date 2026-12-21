const { rateLimit } = require("express-rate-limit");
const { isTest } = require("../config/env");

const limiter = (limit, minutes, message) =>
  rateLimit({
    windowMs: minutes * 60_000,
    limit,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    skip: () => isTest,
    // Render sits behind Cloudflare, which always sets this header to the real visitor address.
    keyGenerator: (req) => req.get("cf-connecting-ip") || req.ip,
    message: { success: false, message },
  });

// Partner sites send all their customers through one server, so they get a larger allowance, counted per partner.
const partnerLimiter = rateLimit({
  windowMs: 60_000,
  limit: 240,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  skip: () => isTest,
  keyGenerator: (req) => `partner:${req.partner}`,
  message: { success: false, message: "Too many requests. Please slow down and try again in a minute." },
});

module.exports = {
  partnerLimiter,
  authLimiter: limiter(30, 15, "Too many attempts. Please try again in a few minutes."),
  emailLimiter: limiter(6, 60, "Too many reset requests. Please try again later."),
  orderLimiter: limiter(30, 15, "Too many orders from this connection. Please try again shortly."),
  couponLimiter: limiter(40, 15, "Too many coupon attempts. Please try again shortly."),
};
