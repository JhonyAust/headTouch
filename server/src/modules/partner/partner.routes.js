/**
 * Partner API (version 1): lets another site (Sperolife) show HeadTouch products and place orders.
 * Orders go through the same checks as the shop: prices and stock come from this database, and stock
 * is taken at once. Full guide: docs/PARTNER_API.md
 */
const express = require("express");
const env = require("../../config/env");
const Order = require("../orders/order.model");
const Product = require("../products/product.model");
const orders = require("../orders/order.service");
const { announceOrder } = require("../../realtime/socket");
const { isInMaintenance } = require("../settings/setting.service");
const { HttpError, badRequest, handle, notFound } = require("../../core/errors");
const { id, text } = require("../../core/validate");
const { requirePartner } = require("../../middleware/partner");
const { partnerLimiter } = require("../../middleware/rateLimit");

const router = express.Router();
router.use(requirePartner, partnerLimiter);

const STATUS_LABELS = { pending: "Pending", confirmed: "Confirmed", inProcess: "In process", inShipping: "Shipped", delivered: "Delivered", rejected: "Cancelled" };
const lostPhoto = (url) => !url || url.includes("res.cloudinary.com");
const sizesOf = (url) => (/-full\.webp$/.test(url) ? { full: url, medium: url.replace(/-full\.webp$/, "-medium.webp"), thumb: url.replace(/-full\.webp$/, "-thumb.webp") } : { full: url, medium: url, thumb: url });
const slug = (title = "") => title.toLowerCase().replace(/ /g, "-").replace(/[^\w-]+/g, "");

function productOut(product, withDescription) {
  const onSale = product.salePrice > 0;
  return {
    id: String(product._id),
    title: product.title,
    ...(withDescription && { description: product.description || "" }),
    category: product.category || null,
    currency: "BDT",
    price: onSale ? product.salePrice : product.price,
    regularPrice: product.price,
    onSale,
    stock: Math.max(0, product.totalStock || 0),
    inStock: product.totalStock > 0,
    images: (product.images || []).filter((url) => !lostPhoto(url)).map(sizesOf),
    url: `${env.clientUrl}/product/${product.category || "unknown"}/${slug(product.title)}-${product._id}`,
    updatedAt: product.updatedAt,
  };
}

function orderOut(order) {
  const subtotal = order.cartItems.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0);
  const deliveryCharge = money(order.totalAmount - subtotal + (order.discountAmount || 0));
  return {
    id: String(order._id),
    externalId: order.externalId,
    status: order.orderStatus,
    statusLabel: STATUS_LABELS[order.orderStatus] || order.orderStatus,
    paymentMethod: "cash_on_delivery",
    paymentStatus: order.paymentStatus,
    items: order.cartItems.map((item) => ({ productId: item.productId, title: item.title, unitPrice: Number(item.price), quantity: item.quantity })),
    subtotal: money(subtotal),
    deliveryCharge,
    shippingArea: deliveryCharge === orders.SHIPPING.outside ? "outside" : "inside",
    total: order.totalAmount,
    currency: "BDT",
    customer: { name: order.addressInfo?.name, phone: order.addressInfo?.phone, address: order.addressInfo?.address, city: order.addressInfo?.city, postCode: order.addressInfo?.pincode },
    createdAt: order.orderDate,
    updatedAt: order.orderUpdateDate,
  };
}
function money(value) {
  return Math.round(value * 100) / 100;
}

/* Products */

router.get("/products", handle(async (req, res) => {
  const filter = {};
  const category = text(req.query.category, { max: 30 });
  if (category) filter.category = category;
  if (req.query.inStock === "true") filter.totalStock = { $gt: 0 };
  const list = await Product.find(filter).select("-description -__v").sort({ createdAt: -1 }).lean();
  res.json({ success: true, count: list.length, data: list.map((product) => productOut(product, false)) });
}));

router.get("/products/:id", handle(async (req, res) => {
  const product = await Product.findById(id(req.params.id, "Product")).select("-__v").lean();
  if (!product) throw notFound("Product not found");
  res.json({ success: true, data: productOut(product, true) });
}));

/* Orders */

router.post("/orders", handle(async (req, res) => {
  const body = req.body || {};
  const externalId = text(body.externalId, { field: "externalId", required: true, max: 100 });
  const channel = req.partner;

  // Sending the same order twice (a timeout, a retry) returns the first one instead of a copy.
  const existing = await Order.findOne({ channel, externalId }).lean();
  if (existing) return res.status(200).json({ success: true, duplicate: true, data: orderOut(existing) });

  if (await isInMaintenance()) {
    const closed = new HttpError(503, "HeadTouch is closed for a short upgrade. Please try again later.", { code: "STORE_CLOSED" });
    closed.expose = true;
    throw closed;
  }
  if (!Array.isArray(body.items) || !body.items.length) throw badRequest("items must list at least one product");
  if (body.shippingArea && !["inside", "outside"].includes(body.shippingArea)) throw badRequest('shippingArea must be "inside" or "outside"');
  const customer = body.customer || {};

  let order;
  try {
    order = await orders.createOrder(null, {
      cartItems: body.items.map((item) => ({ productId: item?.productId, quantity: item?.quantity })),
      addressInfo: { name: customer.name, phone: customer.phone, address: customer.address, city: customer.city, pincode: customer.postCode, notes: [`Order from ${channel} (${externalId})`, customer.notes].filter(Boolean).join(". ") },
      shippingType: body.shippingArea || "inside",
      totalAmount: body.expectedTotal,
    }, { channel, externalId });
  } catch (error) {
    if (error.code === 11000) {
      const first = await Order.findOne({ channel, externalId }).lean();
      if (first) return res.status(200).json({ success: true, duplicate: true, data: orderOut(first) });
    }
    throw error;
  }
  announceOrder(order);
  res.status(201).json({ success: true, data: orderOut(order.toObject ? order.toObject() : order) });
}));

// The partner's customer cancels before HeadTouch has confirmed the order. The caps go back in stock.
router.post("/orders/:id/cancel", handle(async (req, res) => {
  const mine = await Order.findOne({ _id: id(req.params.id, "Order"), channel: req.partner }).select("_id").lean();
  if (!mine) throw notFound("Order not found");
  const { order } = await orders.updateStatus(String(mine._id), "rejected", { only: ["pending", "rejected"] });
  res.json({ success: true, data: orderOut(order) });
}));

router.get("/orders", handle(async (req, res) => {
  const externalId = text(req.query.externalId, { field: "externalId", required: true, max: 100 });
  const order = await Order.findOne({ channel: req.partner, externalId }).lean();
  if (!order) throw notFound("Order not found");
  res.json({ success: true, data: orderOut(order) });
}));

router.get("/orders/:id", handle(async (req, res) => {
  // A partner only ever sees its own orders.
  const order = await Order.findOne({ _id: id(req.params.id, "Order"), channel: req.partner }).lean();
  if (!order) throw notFound("Order not found");
  res.json({ success: true, data: orderOut(order) });
}));

module.exports = router;
