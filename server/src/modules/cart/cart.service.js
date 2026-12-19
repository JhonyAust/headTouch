const Cart = require("./cart.model");
const Product = require("../products/product.model");
const { notFound } = require("../../core/errors");
const { id, number } = require("../../core/validate");

/** The cart as the website shows it. Products that were deleted since are left out. */
async function getCart(userId) {
  const cart = await Cart.findOne({ userId })
    .populate({ path: "items.productId", select: "images title price salePrice totalStock" })
    .lean();
  const items = (cart?.items || [])
    .filter((item) => item.productId)
    .map(({ productId: product, quantity }) => ({
      productId: product._id,
      image: product.images?.[0] || "",
      title: product.title,
      price: product.price,
      salePrice: product.salePrice,
      totalStock: product.totalStock,
      quantity,
    }));
  return { _id: cart?._id || null, cartId: cart?._id || null, userId, items };
}

const readQuantity = (value) => number(value, { field: "Quantity", min: 1, max: 999, integer: true });

async function addItem(userId, body) {
  const productId = id(body.productId, "Product");
  const quantity = readQuantity(body.quantity);
  const product = await Product.findById(productId).select("images").lean();
  if (!product) throw notFound("Product not found");

  const { matchedCount } = await Cart.updateOne({ userId, "items.productId": productId }, { $inc: { "items.$.quantity": quantity } });
  if (!matchedCount) {
    await Cart.updateOne({ userId }, { $push: { items: { productId, quantity, image: product.images?.[0] } } }, { upsert: true });
  }
  return getCart(userId);
}

async function setQuantity(userId, body) {
  const productId = id(body.productId, "Product");
  const { matchedCount } = await Cart.updateOne(
    { userId, "items.productId": productId },
    { $set: { "items.$.quantity": readQuantity(body.quantity) } }
  );
  if (!matchedCount) throw notFound("This item is no longer in your cart");
  return getCart(userId);
}

async function removeItem(userId, productId) {
  await Cart.updateOne({ userId }, { $pull: { items: { productId: id(productId, "Product") } } });
  return getCart(userId);
}

const clearCart = (userId) => Cart.updateOne({ userId }, { $set: { items: [] } });

module.exports = { getCart, addItem, setQuantity, removeItem, clearCart };
