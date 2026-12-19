const express = require("express");
const service = require("./setting.service");
const { cached, clearStoreCache } = require("../../core/storeCache");
const { handle } = require("../../core/errors");
const { requireAdmin } = require("../../middleware/auth");

// Read by every shop visit, so it is cached like the catalogue (and at the Cloudflare edge).
const shop = express.Router();
shop.get("/", cached(() => "settings", async () => ({ success: true, data: await service.getSettings() })));

const admin = express.Router();
admin.use(requireAdmin);
admin.get("/", handle(async (_req, res) => {
  res.json({ success: true, data: await service.getSettings() });
}));
admin.put("/maintenance", handle(async (req, res) => {
  const data = await service.saveMaintenance(req.body);
  clearStoreCache();
  res.json({ success: true, message: data.maintenance.enabled ? "Maintenance mode is on" : "The store is open", data });
}));

module.exports = { shop, admin };
