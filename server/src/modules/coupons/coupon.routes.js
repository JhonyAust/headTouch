const router = require("express").Router();
const service = require("./coupon.service");
const { handle } = require("../../core/errors");
const { requireAdmin } = require("../../middleware/auth");
const { couponLimiter } = require("../../middleware/rateLimit");

router.post("/validate", couponLimiter, handle(async (req, res) => {
  const { code, name, discountPercentage } = await service.findValid(req.body.code);
  res.json({ success: true, discount: discountPercentage, data: { code, name, discountPercentage } });
}));

router.use(requireAdmin);
router.get("/all", handle(async (_req, res) => res.json({ success: true, data: await service.list() })));
router.post("/create", handle(async (req, res) => res.json({ success: true, data: await service.create(req.body) })));
router.put("/update/:id", handle(async (req, res) => {
  res.json({ success: true, data: await service.update(req.params.id, req.body) });
}));
router.delete("/delete/:id", handle(async (req, res) => {
  await service.remove(req.params.id);
  res.json({ success: true, message: "Coupon deleted" });
}));

module.exports = router;
