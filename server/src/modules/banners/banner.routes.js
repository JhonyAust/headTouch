const router = require("express").Router();
const Banner = require("./banner.model");
const { cached, clearStoreCache } = require("../../core/storeCache");
const { handle, notFound } = require("../../core/errors");
const { id, text } = require("../../core/validate");
const { requireAdmin } = require("../../middleware/auth");

router.get("/get", cached(
  () => "banners",
  async () => ({ success: true, data: await Banner.find().select("image createdAt").lean() })
));

router.post("/add", requireAdmin, handle(async (req, res) => {
  const data = await Banner.create({ image: text(req.body.image, { field: "Image", required: true, max: 1000 }) });
  clearStoreCache();
  res.status(201).json({ success: true, data });
}));
router.delete("/delete/:id", requireAdmin, handle(async (req, res) => {
  if (!(await Banner.findByIdAndDelete(id(req.params.id)))) throw notFound("Banner not found");
  clearStoreCache();
  res.json({ success: true, message: "Banner deleted" });
}));

module.exports = router;
