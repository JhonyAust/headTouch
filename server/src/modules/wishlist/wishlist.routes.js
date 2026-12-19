const router = require("express").Router();
const Wishlist = require("./wishlist.model");
const { handle } = require("../../core/errors");
const { id } = require("../../core/validate");
const { requireSelf } = require("../../middleware/auth");

router.post("/toggle", requireSelf((req) => req.body.userId), handle(async (req, res) => {
  const user = req.user.id;
  const product = id(req.body.productId, "Product");
  const removed = await Wishlist.updateOne({ user, products: product }, { $pull: { products: product } });
  if (!removed.matchedCount) {
    await Wishlist.updateOne({ user }, { $addToSet: { products: product } }, { upsert: true });
  }
  const wishlist = await Wishlist.findOne({ user }).lean();
  res.json({ success: true, message: "Wishlist updated", products: wishlist?.products || [] });
}));

router.get("/:userId", requireSelf((req) => req.params.userId), handle(async (req, res) => {
  const wishlist = await Wishlist.findOne({ user: req.user.id })
    .populate({ path: "products", select: "-description -__v" })
    .lean();
  res.json({ success: true, products: wishlist?.products || [] });
}));

module.exports = router;
