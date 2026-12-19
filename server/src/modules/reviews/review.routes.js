const router = require("express").Router();
const Review = require("./review.model");
const Order = require("../orders/order.model");
const Product = require("../products/product.model");
const { cached, clearStoreCache } = require("../../core/storeCache");
const { handle, badRequest, forbidden } = require("../../core/errors");
const { id, number, text } = require("../../core/validate");
const { requireUser } = require("../../middleware/auth");

router.post("/add", requireUser, handle(async (req, res) => {
  const productId = id(req.body.productId, "Product");
  const { id: userId, userName } = req.user;
  const reviewMessage = text(req.body.reviewMessage, { field: "Review", required: true, max: 500 });
  const reviewValue = number(req.body.reviewValue, { field: "Rating", min: 1, max: 5, integer: true });

  if (!(await Order.exists({ userId, "cartItems.productId": productId }))) {
    throw forbidden("You can review a product after you have ordered it");
  }
  if (await Review.exists({ productId, userId })) throw badRequest("You have already reviewed this product");

  const data = await Review.create({ productId, userId, userName, reviewMessage, reviewValue });
  const [{ average }] = await Review.aggregate([
    { $match: { productId } },
    { $group: { _id: null, average: { $avg: "$reviewValue" } } },
  ]);
  await Product.updateOne({ _id: productId }, { averageReview: average });
  clearStoreCache();
  res.status(201).json({ success: true, message: "Thank you. Your review has been submitted.", data });
}));

router.get("/:productId", cached(
  ({ params }) => `reviews:${params.productId}`,
  async ({ params }) => ({
    success: true,
    data: await Review.find({ productId: id(params.productId, "Product") })
      .select("userName reviewMessage reviewValue createdAt")
      .lean(),
  })
));

module.exports = router;
