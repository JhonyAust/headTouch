const express = require("express");
const service = require("./order.service");
const { announceOrder } = require("../../realtime/socket");
const { HttpError, handle } = require("../../core/errors");
const { isInMaintenance } = require("../settings/setting.service");
const { isAdmin, requireAdmin, requireSelf, requireUser } = require("../../middleware/auth");
const { orderLimiter } = require("../../middleware/rateLimit");

const shop = express.Router();
// Guests can order without an account, so there is no sign-in check here.
shop.post("/create", orderLimiter, handle(async (req, res) => {
  if ((await isInMaintenance()) && !(await isAdmin(req.user))) {
    const closed = new HttpError(503, "The store is closed for a short upgrade. Please order again soon.");
    closed.expose = true; // a planned message, safe to show
    throw closed;
  }
  const order = await service.createOrder(req.user, req.body);
  announceOrder(order);
  res.status(201).json({ success: true, message: "Order placed successfully", data: order });
}));
shop.get("/list/:userId", requireSelf((req) => req.params.userId), handle(async (req, res) => {
  res.json({ success: true, data: await service.listByUser(req.user.id) });
}));
shop.get("/details/:id", requireUser, handle(async (req, res) => {
  res.json({ success: true, data: await service.getOrder(req.params.id, req.user.id) });
}));

const admin = express.Router();
admin.use(requireAdmin);
admin.get("/get", handle(async (_req, res) => {
  res.json({ success: true, data: await service.listAll() });
}));
admin.get("/details/:id", handle(async (req, res) => {
  res.json({ success: true, data: await service.getOrder(req.params.id) });
}));
admin.put("/update/:id", handle(async (req, res) => {
  const { order, message } = await service.updateStatus(req.params.id, req.body.orderStatus);
  res.json({ success: true, message, data: order });
}));

module.exports = { shop, admin };
