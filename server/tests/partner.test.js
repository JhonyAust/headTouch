const { after, before, beforeEach, test } = require("node:test");
const assert = require("node:assert/strict");
const { start, reset, stop, signedIn, createProduct, request, ADDRESS } = require("./helpers");
const Product = require("../src/modules/products/product.model");
const Order = require("../src/modules/orders/order.model");

const KEY = "test-key-sperolife-0123456789abcdef0123";
const OTHER = "test-key-other-shop-0123456789abcdef01234";
let app;
before(async () => { app = await start(); await Order.syncIndexes(); });
beforeEach(reset);
after(stop);

const api = (method, path, key = KEY) => request(app)[method](`/api/partner/v1${path}`).set("X-Api-Key", key);
const customer = { name: ADDRESS.name, phone: ADDRESS.phone, address: ADDRESS.address, city: ADDRESS.city, postCode: ADDRESS.pincode };
const orderBody = (product, extra = {}) => ({ externalId: "SP-1001", items: [{ productId: String(product._id), quantity: 2 }], customer, shippingArea: "inside", ...extra });

test("partner API needs a valid key", async () => {
  await request(app).get("/api/partner/v1/products").expect(401);
  await api("get", "/products", "wrong-key").expect(401);
  await request(app).get("/api/partner/v1/products").set("Authorization", `Bearer ${KEY}`).expect(200);
});

test("products come with live price, stock, photo sizes and shop link; lost photos are left out", async () => {
  await createProduct({ images: ["https://res.cloudinary.com/x/old.jpg", "https://media.test/a-full.webp"] });
  await createProduct({ title: "Sold Out Cap", totalStock: 0 });
  const { body } = await api("get", "/products").expect(200);
  assert.equal(body.count, 2);
  const cap = body.data.find((p) => p.title !== "Sold Out Cap");
  assert.equal(cap.currency, "BDT");
  assert.equal(cap.price, 400);
  assert.equal(cap.stock, 5);
  assert.deepEqual(cap.images, [{ full: "https://media.test/a-full.webp", medium: "https://media.test/a-medium.webp", thumb: "https://media.test/a-thumb.webp" }]);
  assert.match(cap.url, /\/product\/.+-[a-f0-9]{24}$/);
  assert.equal((await api("get", "/products?inStock=true").expect(200)).body.count, 1);
  const one = (await api("get", `/products/${cap.id}`).expect(200)).body.data;
  assert.equal(typeof one.description, "string");
});

test("a partner order takes stock, is marked with the partner, and a repeat returns the same order", async () => {
  const product = await createProduct();
  const first = await api("post", "/orders").send(orderBody(product)).expect(201);
  assert.equal(first.body.data.total, 880);
  assert.equal(first.body.data.deliveryCharge, 80);
  assert.equal(first.body.data.status, "pending");
  assert.equal((await Product.findById(product._id)).totalStock, 3);
  const saved = await Order.findById(first.body.data.id).lean();
  assert.equal(saved.channel, "sperolife");
  assert.equal(saved.externalId, "SP-1001");

  const again = await api("post", "/orders").send(orderBody(product)).expect(200);
  assert.equal(again.body.duplicate, true);
  assert.equal(again.body.data.id, first.body.data.id);
  assert.equal((await Product.findById(product._id)).totalStock, 3, "stock taken only once");

  // shows in the HeadTouch admin like any other order
  const { agent } = await signedIn(app, "boss", "admin");
  const listed = (await agent.get("/api/admin/orders/get").expect(200)).body.data;
  assert.equal(listed[0].channel, "sperolife");

  // status follows admin changes
  await agent.put(`/api/admin/orders/update/${first.body.data.id}`).send({ orderStatus: "inShipping" }).expect(200);
  assert.equal((await api("get", `/orders/${first.body.data.id}`).expect(200)).body.data.statusLabel, "Shipped");
  assert.equal((await api("get", "/orders?externalId=SP-1001").expect(200)).body.data.id, first.body.data.id);
});

test("partner orders refuse a wrong expected total, too little stock and bad input, without taking stock", async () => {
  const product = await createProduct();
  const wrong = await api("post", "/orders").send(orderBody(product, { expectedTotal: 100 })).expect(409);
  assert.equal(wrong.body.code, "PRICE_CHANGED");
  await api("post", "/orders").send(orderBody(product, { externalId: "SP-2", items: [{ productId: String(product._id), quantity: 9 }] })).expect(400);
  await api("post", "/orders").send(orderBody(product, { externalId: "" })).expect(400);
  await api("post", "/orders").send(orderBody(product, { externalId: "SP-3", customer: { ...customer, phone: "123" } })).expect(400);
  await api("post", "/orders").send(orderBody(product, { externalId: "SP-4", shippingArea: "moon" })).expect(400);
  assert.equal((await Product.findById(product._id)).totalStock, 5);
  assert.equal(await Order.countDocuments(), 0);
  await api("post", "/orders").send(orderBody(product, { externalId: "SP-5", expectedTotal: 880 })).expect(201);
});

test("a partner sees only its own orders, never shop orders or another partner's", async () => {
  const product = await createProduct();
  const mine = (await api("post", "/orders").send(orderBody(product)).expect(201)).body.data.id;
  await api("get", `/orders/${mine}`, OTHER).expect(404);
  await api("get", "/orders?externalId=SP-1001", OTHER).expect(404);
  const shop = await request(app).post("/api/shop/order/create").send({
    cartItems: [{ productId: String(product._id), quantity: 1 }], addressInfo: ADDRESS, shippingType: "inside", totalAmount: 480,
  }).expect(201);
  await api("get", `/orders/${shop.body.data._id}`).expect(404);
  // the same partner order number from another partner is a separate order
  await api("post", "/orders", OTHER).send(orderBody(product, { items: [{ productId: String(product._id), quantity: 1 }] })).expect(201);
});

test("partner orders pause during maintenance", async () => {
  const product = await createProduct();
  const { agent } = await signedIn(app, "boss", "admin");
  await agent.put("/api/admin/settings/maintenance").send({ enabled: true }).expect(200);
  const closed = await api("post", "/orders").send(orderBody(product)).expect(503);
  assert.equal(closed.body.code, "STORE_CLOSED");
  await api("get", "/products").expect(200);
});

test("a partner can cancel a pending order, which returns the stock, but not one HeadTouch has confirmed", async () => {
  const product = await createProduct();
  const first = (await api("post", "/orders").send(orderBody(product)).expect(201)).body.data.id;
  assert.equal((await Product.findById(product._id)).totalStock, 3);
  const cancelled = await api("post", `/orders/${first}/cancel`).expect(200);
  assert.equal(cancelled.body.data.statusLabel, "Cancelled");
  assert.equal((await Product.findById(product._id)).totalStock, 5);
  await api("post", `/orders/${first}/cancel`).expect(200); // cancelling again changes nothing
  assert.equal((await Product.findById(product._id)).totalStock, 5);

  const made = await api("post", "/orders").send(orderBody(product, { externalId: "SP-2" }));
  assert.equal(made.status, 201, JSON.stringify(made.body));
  const second = made.body.data.id;
  const { agent } = await signedIn(app, "boss", "admin");
  await agent.put(`/api/admin/orders/update/${second}`).send({ orderStatus: "confirmed" }).expect(200);
  await api("post", `/orders/${second}/cancel`).expect(400);
  await api("post", `/orders/${second}/cancel`, OTHER).expect(404);
});
