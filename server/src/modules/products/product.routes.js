const express = require("express");
const multer = require("multer");
const env = require("../../config/env");
const service = require("./product.service");
const { storeImage, BANNER_SIZES } = require("../../storage/images");
const { cached, clearStoreCache } = require("../../core/storeCache");
const { handle, badRequest } = require("../../core/errors");
const { requireAdmin } = require("../../middleware/auth");

const shop = express.Router();
shop.get("/get", cached(
  ({ query }) => `products:${JSON.stringify([query.category, query.brand, query.sortBy])}`,
  async ({ query }) => ({ success: true, data: await service.list(query) })
));
shop.get("/get/:id", cached(
  ({ params }) => `product:${params.id}`,
  async ({ params }) => ({ success: true, data: await service.details(params.id) })
));

const search = express.Router();
search.get("/:keyword", cached(
  ({ params }) => `search:${params.keyword.trim().toLowerCase()}`,
  async ({ params }) => ({ success: true, data: await service.search(params.keyword) })
));

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: env.maxUploadMb * 1024 * 1024, files: 1 } });

const admin = express.Router();
admin.use(requireAdmin);
admin.post("/upload-image", upload.single("my_file"), handle(async (req, res) => {
  if (!req.file) throw badRequest("Choose an image to upload");
  // ?kind=banner keeps homepage banners sharp on wide screens
  const url = await storeImage(req.file.buffer, undefined, req.query.kind === "banner" ? BANNER_SIZES : undefined);
  res.json({ success: true, result: { url, secure_url: url } });
}));
admin.get("/get", handle(async (_req, res) => {
  res.json({ success: true, data: await service.listForAdmin() });
}));
admin.post("/add", handle(async (req, res) => {
  const data = await service.create(req.body);
  clearStoreCache();
  res.status(201).json({ success: true, data });
}));
admin.put("/edit/:id", handle(async (req, res) => {
  const data = await service.update(req.params.id, req.body);
  clearStoreCache();
  res.json({ success: true, data });
}));
admin.delete("/delete/:id", handle(async (req, res) => {
  await service.remove(req.params.id);
  clearStoreCache();
  res.json({ success: true, message: "Product deleted" });
}));

module.exports = { shop, search, admin };
