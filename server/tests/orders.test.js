const { after, before, beforeEach, test } = require("node:test");
const assert = require("node:assert/strict");
const { start, reset, stop, signedIn, createProduct, request, ADDRESS } = require("./helpers");
const Product = require("../src/modules/products/product.model");
const Order = require("../src/modules/orders/order.model");
const Coupon = require("../src/modules/coupons/coupon.model");

let app;
before(async () => { app = await start(); });
beforeEach(reset);
after(stop);

const orderFor = (product, extra = {}) => ({
  cartItems: [{ productId: String(product._id), title: product.title, quantity: 2 }],
  addressInfo: ADDRESS, shippingType: "inside", totalAmount: 880, ...extra,
});
const place = (body, agent = request(app)) => agent.post("/api/shop/order/create").send(body);

test("a guest can order; price, stock and total come from the database", async () => {
  const product = await createProduct();
  const { body } = await place(orderFor(product)).expect(201);
  assert.equal(body.data.totalAmount, 880);
  assert.equal(body.data.cartItems[0].price, "400");
  assert.equal(body.data.orderStatus, "pending");
  assert.equal((await Product.findById(product._id)).totalStock, 3);
});

test("a changed total is refused instead of silently charged", async () => {
  const product = await createProduct();
  const { body } = await place(orderFor(product, { totalAmount: 1 })).expect(409);
  assert.equal(body.code, "PRICE_CHANGED");
  assert.equal(await Order.countDocuments(), 0);
  assert.equal((await Product.findById(product._id)).totalStock, 5);
});

test("when one line is short, no stock is taken from the others", async () => {
  const a = await createProduct();
  const b = await createProduct({ title: "Rare Cap", totalStock: 1 });
  await place({
    ...orderFor(a), totalAmount: 1680,
    cartItems: [{ productId: String(a._id), quantity: 2 }, { productId: String(b._id), quantity: 2 }],
  }).expect(400);
  assert.equal((await Product.findById(a._id)).totalStock, 5);
  assert.equal((await Product.findById(b._id)).totalStock, 1);
});

test("the last item cannot be sold twice", async () => {
  const product = await createProduct({ totalStock: 2 });
  const results = await Promise.all([place(orderFor(product)), place(orderFor(product))]);
  assert.deepEqual(results.map((r) => r.status).sort(), [201, 400]);
  assert.equal((await Product.findById(product._id)).totalStock, 0);
});

test("coupons ignore letter case and expired ones are refused", async () => {
  const product = await createProduct();
  await Coupon.create({ name: "Ten", code: "Save10", discountPercentage: 10 });
  await Coupon.create({ name: "Old", code: "OLD", discountPercentage: 10, expiryDate: new Date(0) });
  const { body } = await place(orderFor(product, { couponCode: "SAVE10", totalAmount: 800 })).expect(201);
  assert.equal(body.data.discountAmount, 80);
  assert.equal(body.data.discountPercentage, 10);
  await place(orderFor(product, { couponCode: "OLD", totalAmount: 800 })).expect(400);
});

test("cart, wishlist, order history and review for a signed-in customer", async () => {
  const product = await createProduct();
  const productId = String(product._id);
  const { agent, id: userId } = await signedIn(app, "anna");
  await agent.post("/api/shop/cart/add").send({ userId, productId, quantity: 1 }).expect(200);
  const cart = await agent.post("/api/shop/cart/add").send({ userId, productId, quantity: 1 }).expect(200);
  assert.equal(cart.body.data.items[0].quantity, 2);
  assert.equal(cart.body.data.items[0].totalStock, 5);

  assert.deepEqual((await agent.post("/api/wishlist/toggle").send({ userId, productId }).expect(200)).body.products, [productId]);
  assert.deepEqual((await agent.post("/api/wishlist/toggle").send({ userId, productId }).expect(200)).body.products, []);

  const review = { productId, reviewMessage: "Good", reviewValue: 4 };
  await agent.post("/api/shop/review/add").send(review).expect(403);
  const { body } = await place(orderFor(product), agent).expect(201);
  assert.equal((await agent.get(`/api/shop/cart/get/${userId}`)).body.data.items.length, 0);
  assert.equal((await agent.get(`/api/shop/order/list/${userId}`)).body.data.length, 1);
  await agent.post("/api/shop/review/add").send(review).expect(201);
  await agent.post("/api/shop/review/add").send(review).expect(400);
  assert.equal((await Product.findById(productId)).averageReview, 4);

  const stranger = await signedIn(app, "bob");
  await stranger.agent.get(`/api/shop/order/details/${body.data._id}`).expect(403);

  const admin = await signedIn(app, "boss", "admin");
  const updated = await admin.agent.put(`/api/admin/orders/update/${body.data._id}`).send({ orderStatus: "delivered" }).expect(200);
  assert.equal(updated.body.data.paymentStatus, "paid");
});

test("maintenance mode: only admins switch it, everyone can read it, and shoppers cannot order", async () => {
  const product = await createProduct();
  const { agent: customer } = await signedIn(app, "shopper");
  const { agent: admin } = await signedIn(app, "boss", "admin");
  const settings = { enabled: true, title: "Something big is coming", message: "New caps soon", launchAt: "2030-01-01T10:00:00.000Z" };

  await request(app).put("/api/admin/settings/maintenance").send(settings).expect(401);
  await customer.put("/api/admin/settings/maintenance").send(settings).expect(403);
  assert.equal((await request(app).get("/api/common/settings").expect(200)).body.data.maintenance.enabled, false);

  await admin.put("/api/admin/settings/maintenance").send(settings).expect(200);
  const open = (await request(app).get("/api/common/settings").expect(200)).body.data.maintenance;
  assert.deepEqual([open.enabled, open.title, open.launchAt], [true, "Something big is coming", "2030-01-01T10:00:00.000Z"]);

  const refused = await place(orderFor(product)).expect(503);
  assert.match(refused.body.message, /closed/);
  await place(orderFor(product), customer).expect(503);
  assert.equal((await Product.findById(product._id)).totalStock, 5);
  await place(orderFor(product), admin).expect(201); // admins can still place test orders

  await admin.put("/api/admin/settings/maintenance").send({ enabled: false }).expect(200);
  await place(orderFor(product)).expect(201);
  await admin.put("/api/admin/settings/maintenance").send({ enabled: true, launchAt: "not a date" }).expect(400);
});

test("rejecting an order returns its stock; reopening takes it again, once, and only if there is enough", async () => {
  const product = await createProduct(); // 5 in stock
  const { agent: admin } = await signedIn(app, "boss", "admin");
  const id = (await place(orderFor(product)).expect(201)).body.data._id; // takes 2 -> 3
  const stock = async () => (await Product.findById(product._id)).totalStock;

  await admin.put(`/api/admin/orders/update/${id}`).send({ orderStatus: "rejected" }).expect(200);
  assert.equal(await stock(), 5);
  await admin.put(`/api/admin/orders/update/${id}`).send({ orderStatus: "rejected" }).expect(200);
  assert.equal(await stock(), 5, "rejecting twice returns stock once");

  await admin.put(`/api/admin/orders/update/${id}`).send({ orderStatus: "confirmed" }).expect(200);
  assert.equal(await stock(), 3);

  await admin.put(`/api/admin/orders/update/${id}`).send({ orderStatus: "rejected" }).expect(200);
  await Product.updateOne({ _id: product._id }, { totalStock: 1 }); // sold elsewhere meanwhile
  await admin.put(`/api/admin/orders/update/${id}`).send({ orderStatus: "confirmed" }).expect(400);
  assert.equal(await stock(), 1, "a refused reopen changes nothing");
  assert.equal((await Order.findById(id)).orderStatus, "rejected");

  // an order rejected before this change never returned stock, so reopening it takes nothing
  const old = await Order.create({ cartItems: [{ productId: String(product._id), title: "Old", price: "400", quantity: 1 }], addressInfo: ADDRESS, orderStatus: "rejected", totalAmount: 480, orderDate: new Date() });
  await admin.put(`/api/admin/orders/update/${old._id}`).send({ orderStatus: "confirmed" }).expect(200);
  assert.equal(await stock(), 1);
});
