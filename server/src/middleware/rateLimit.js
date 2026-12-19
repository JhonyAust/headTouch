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

module.exports = {
  authLimiter: limiter(30, 15, "Too many attempts. Please try again in a few minutes."),
  emailLimiter: limiter(6, 60, "Too many reset requests. Please try again later."),
  orderLimiter: limiter(30, 15, "Too many orders from this connection. Please try again shortly."),
  couponLimiter: limiter(40, 15, "Too many coupon attempts. Please try again shortly."),
};
