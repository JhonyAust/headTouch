const express = require("express");
const compression = require("compression");
const cookieParser = require("cookie-parser");
const cors = require("cors");
const helmet = require("helmet");
const mongoose = require("mongoose");
const env = require("./config/env");
const { loadUser } = require("./middleware/auth");
const { requestLog } = require("./middleware/requestLog");
const { errorHandler, notFoundHandler } = require("./core/errors");
const { UPLOAD_DIR } = require("./storage/drivers");
const products = require("./modules/products/product.routes");
const orders = require("./modules/orders/order.routes");
const settings = require("./modules/settings/setting.routes");

const DB_STATES = ["disconnected", "connected", "connecting", "disconnecting"];
// Render sets RENDER_GIT_COMMIT, so the health check shows which commit is running.
const VERSION = (process.env.RENDER_GIT_COMMIT || "local").slice(0, 7);

function createApp() {
  const app = express();
  app.set("trust proxy", 1);
  app.disable("x-powered-by");

  app.use(requestLog);
  app.use(helmet({ contentSecurityPolicy: false, crossOriginResourcePolicy: { policy: "cross-origin" } }));
  app.use(cors({ origin: env.corsOrigins, credentials: true, maxAge: 86_400 }));
  app.use(compression());
  app.use(cookieParser());
  app.use(express.json({ limit: "1mb" }));

  if (!env.isProd) app.use("/uploads", express.static(UPLOAD_DIR, { maxAge: "365d", immutable: true }));

  // Liveness: the process answers. The Cloudflare keep-awake job calls this every ten minutes.
  app.get("/api/health", (_req, res) => {
    res.set("Cache-Control", "no-store").json({
      status: "ok",
      database: DB_STATES[mongoose.connection.readyState] || "unknown",
      uptime: Math.round(process.uptime()),
      version: VERSION,
      timestamp: new Date().toISOString(),
    });
  });
  // Readiness: the database is reachable too. Answers 503 otherwise, for monitors and health checks.
  app.get("/api/ready", async (_req, res) => {
    try {
      if (mongoose.connection.readyState !== 1) throw new Error("not connected");
      await mongoose.connection.db.admin().ping();
      res.set("Cache-Control", "no-store").json({ status: "ready" });
    } catch {
      res.status(503).set("Cache-Control", "no-store").json({ status: "unavailable" });
    }
  });

  app.use(loadUser);
  // Public catalogue routes replace this header; everything else must never be stored by a cache.
  app.use("/api", (_req, res, next) => {
    res.set("Cache-Control", "private, no-store");
    next();
  });

  app.use("/api/auth", require("./modules/auth/auth.routes"));
  app.use("/api/shop/products", products.shop);
  app.use("/api/shop/search", products.search);
  app.use("/api/shop/cart", require("./modules/cart/cart.routes"));
  app.use("/api/shop/address", require("./modules/addresses/address.routes"));
  app.use("/api/shop/order", orders.shop);
  app.use("/api/shop/review", require("./modules/reviews/review.routes"));
  app.use("/api/wishlist", require("./modules/wishlist/wishlist.routes"));
  app.use("/api/coupons", require("./modules/coupons/coupon.routes"));
  app.use("/api/common/feature", require("./modules/banners/banner.routes"));
  app.use("/api/common/settings", settings.shop);
  app.use("/api/admin/products", products.admin);
  app.use("/api/admin/orders", orders.admin);
  app.use("/api/admin/users", require("./modules/users/user.routes"));
  app.use("/api/admin/settings", settings.admin);
  app.use("/api/partner/v1", require("./modules/partner/partner.routes"));

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}

module.exports = { createApp };
