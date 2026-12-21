const Order = require("./order.model");
const Product = require("../products/product.model");
const { findValid } = require("../coupons/coupon.service");
const { clearCart } = require("../cart/cart.service");
const { HttpError, badRequest, forbidden, notFound } = require("../../core/errors");
const { clearStoreCache } = require("../../core/storeCache");
const { id, number, text } = require("../../core/validate");
const { logger } = require("../../core/logger");

const log = logger("order");

const STATUSES = ["pending", "confirmed", "inProcess", "inShipping", "delivered", "rejected"];
/** Keep in step with client/src/config/shipping.js */
const SHIPPING = { inside: 80, outside: 120 };
const BD_PHONE = /^(?:\+?88)?01[3-9]\d{8}$/;
const money = (value) => Math.round(value * 100) / 100;

function readAddress(info = {}) {
  const address = {
    name: text(info.name, { field: "Name", required: true, max: 120 }),
    address: text(info.address, { field: "Address", required: true, max: 500 }),
    city: text(info.city, { field: "City", required: true, max: 100 }),
    pincode: text(info.pincode, { field: "Post code", required: true, max: 20 }),
    phone: text(info.phone, { field: "Phone", required: true, max: 20 }),
    notes: text(info.notes, { field: "Notes", max: 1000 }),
  };
  if (!BD_PHONE.test(address.phone)) throw badRequest("Please enter a valid BD mobile number");
  return address;
}

/** Prices always come from the database, never from the browser. */
async function priceItems(rawItems) {
  if (!Array.isArray(rawItems) || !rawItems.length) throw badRequest("Your cart is empty");
  if (rawItems.length > 100) throw badRequest("This order has too many items");
  const ids = rawItems.map((item) => id(item?.productId, "Product"));
  const products = await Product.find({ _id: { $in: ids } }).select("title images price salePrice").lean();
  const byId = new Map(products.map((product) => [String(product._id), product]));

  return rawItems.map((item) => {
    const product = byId.get(item.productId);
    if (!product) {
      const title = text(item.title, { max: 300 }) || "An item";
      throw badRequest(`${title} is no longer available. Please remove it from your cart.`);
    }
    return {
      productId: item.productId,
      title: product.title,
      image: product.images?.[0] || "",
      price: product.salePrice > 0 ? product.salePrice : product.price,
      quantity: number(item.quantity, { field: "Quantity", min: 1, max: 999, integer: true }),
      size: text(item.size, { max: 20 }) || undefined,
    };
  });
}

const returnStock = (items) =>
  Promise.all(items.map((item) => Product.updateOne({ _id: item.productId }, { $inc: { totalStock: item.quantity } })));

/** Takes stock for every line or for none: if one is short, the lines already taken are returned. */
async function takeStock(items) {
  const taken = [];
  for (const item of items) {
    const { modifiedCount } = await Product.updateOne(
      { _id: item.productId, totalStock: { $gte: item.quantity } },
      { $inc: { totalStock: -item.quantity } }
    );
    if (!modifiedCount) {
      await returnStock(taken);
      throw badRequest(`Not enough stock for ${item.title}`);
    }
    taken.push(item);
  }
}

/**
 * `partner` is set for orders from a partner site: { channel, externalId }. Partners do not use
 * coupons, and may leave out the total (it is then calculated here; when sent, it must match).
 */
async function createOrder(user, body, partner) {
  const addressInfo = readAddress(body.addressInfo);
  const cartItems = await priceItems(body.cartItems);
  const coupon = body.couponCode && !partner ? await findValid(body.couponCode) : null;
  const shipping = SHIPPING[body.shippingType] ?? SHIPPING.inside;

  const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const discountAmount = coupon ? money((subtotal * coupon.discountPercentage) / 100) : 0;
  const totalAmount = money(subtotal + shipping - discountAmount);

  // A shopper must never be charged a total they did not see.
  const checkTotal = !partner || (body.totalAmount !== undefined && body.totalAmount !== null);
  if (checkTotal && Math.abs(number(body.totalAmount, { field: "Total" }) - totalAmount) > 1) {
    throw new HttpError(409, "Prices have changed since you added these items. Please check the new total and order again.", {
      code: "PRICE_CHANGED",
      items: cartItems.map(({ productId, title, image, price }) => ({ productId, title, image, price, salePrice: 0 })),
    });
  }

  await takeStock(cartItems);
  let order;
  try {
    const now = new Date();
    order = await Order.create({
      userId: user?.id,
      cartId: text(body.cartId, { max: 40 }) || undefined,
      cartItems,
      addressInfo,
      couponCode: coupon?.code || null,
      discountPercentage: coupon?.discountPercentage || 0,
      discountAmount,
      orderStatus: "pending",
      paymentMethod: "COD",
      paymentStatus: "pending",
      totalAmount,
      orderDate: now,
      orderUpdateDate: now,
      ...(partner && { channel: partner.channel, externalId: partner.externalId }),
    });
  } catch (error) {
    await returnStock(cartItems);
    throw error;
  }
  clearStoreCache();
  if (user) await clearCart(user.id).catch((error) => log.warn("cart not cleared", { error: error.message }));
  return order;
}

const listByUser = (userId) => Order.find({ userId }).sort({ orderDate: -1 }).lean();
const listAll = () => Order.find().select("-__v").sort({ orderDate: -1 }).lean();

async function getOrder(orderId, ownerId) {
  const order = await Order.findById(id(orderId, "Order")).lean();
  if (!order) throw notFound("Order not found");
  if (ownerId && order.userId !== ownerId) throw forbidden();
  return order;
}

/**
 * Changing the status keeps stock right: rejecting an order puts its caps back in stock, and
 * reopening a rejected order takes them again (refused when there is not enough left).
 * `only` limits which current statuses may change (used for partner cancellations).
 */
async function updateStatus(orderId, orderStatus, { only } = {}) {
  if (!STATUSES.includes(orderStatus)) throw badRequest("Choose an order status");
  const current = await Order.findById(id(orderId, "Order")).lean();
  if (!current) throw notFound("Order not found");
  if (only && !only.includes(current.orderStatus)) throw badRequest(`This order is already ${current.orderStatus} and can no longer be changed this way`);
  if (current.orderStatus === orderStatus) return { order: current, message: "Order status unchanged" };

  const rejecting = orderStatus === "rejected";
  // Orders rejected before stock was returned automatically never gave their stock back, so reopening them takes nothing.
  const reopening = current.orderStatus === "rejected" && current.stockReturned === true;
  const items = current.cartItems.map(({ productId, title, quantity }) => ({ productId, title, quantity }));
  if (reopening) await takeStock(items); // throws "Not enough stock for …" without changing anything

  const delivered = orderStatus === "delivered";
  const changes = {
    orderStatus,
    orderUpdateDate: new Date(),
    ...(delivered && { paymentStatus: "paid" }),
    ...(rejecting ? { stockReturned: true } : current.orderStatus === "rejected" ? { stockReturned: false } : {}),
  };
  // Only changes the order if nobody else changed it meanwhile, so stock is never returned twice.
  const order = await Order.findOneAndUpdate({ _id: current._id, orderStatus: current.orderStatus }, changes, { new: true }).lean();
  if (!order) {
    if (reopening) await returnStock(items);
    throw new HttpError(409, "This order was just changed by someone else. Please reload it.");
  }
  if (rejecting) await returnStock(items);
  if (rejecting || reopening) clearStoreCache();

  const message = delivered ? "Order delivered and payment marked as paid"
    : rejecting ? "Order rejected and its items returned to stock"
    : reopening ? "Order reopened and its items taken from stock again"
    : "Order status updated";
  return { order, message };
}

module.exports = { createOrder, listByUser, listAll, getOrder, updateStatus, STATUSES, SHIPPING };
