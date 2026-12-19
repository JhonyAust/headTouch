const router = require("express").Router();
const Banner = require("./banner.model");
const { cached, clearStoreCache } = require("../../core/storeCache");
const { handle, notFound } = require("../../core/errors");
const { id, text } = require("../../core/validate");
const { requireAdmin } = require("../../middleware/auth");

router.get("/get", cached(
  () => "banners",
  async () => ({ success: true, data: await Banner.find().select("image mobileImage createdAt").lean() })
));

router.post("/add", requireAdmin, handle(async (req, res) => {
  const data = await Banner.create({
    image: text(req.body.image, { field: "Image", required: true, max: 1000 }),
    mobileImage: text(req.body.mobileImage, { field: "Phone image", max: 1000 }),
  });
  clearStoreCache();
  res.status(201).json({ success: true, data });
}));
// Adds, replaces or (with an empty value) removes the phone version of a banner.
router.put("/edit/:id", requireAdmin, handle(async (req, res) => {
  const mobileImage = text(req.body.mobileImage, { field: "Phone image", max: 1000 });
  const data = await Banner.findByIdAndUpdate(id(req.params.id), { $set: { mobileImage } }, { new: true }).lean();
  if (!data) throw notFound("Banner not found");
  clearStoreCache();
  res.json({ success: true, message: mobileImage ? "Phone version saved" : "Phone version removed", data });
}));
router.delete("/delete/:id", requireAdmin, handle(async (req, res) => {
  if (!(await Banner.findByIdAndDelete(id(req.params.id)))) throw notFound("Banner not found");
  clearStoreCache();
  res.json({ success: true, message: "Banner deleted" });
}));

module.exports = router;
