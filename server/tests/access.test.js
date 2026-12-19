const { after, before, beforeEach, test } = require("node:test");
const assert = require("node:assert/strict");
const { start, reset, stop, signedIn, createProduct, createUser, request } = require("./helpers");
const User = require("../src/modules/users/user.model");

let app;
before(async () => { app = await start(); });
beforeEach(reset);
after(stop);

const ADMIN_ROUTES = [
  ["get", "/api/admin/products/get"], ["post", "/api/admin/products/add"], ["post", "/api/admin/products/upload-image"],
  ["put", "/api/admin/products/edit/000000000000000000000000"], ["delete", "/api/admin/products/delete/000000000000000000000000"],
  ["get", "/api/admin/orders/get"], ["put", "/api/admin/orders/update/000000000000000000000000"], ["get", "/api/admin/users"],
  ["get", "/api/coupons/all"], ["post", "/api/coupons/create"], ["delete", "/api/coupons/delete/000000000000000000000000"],
  ["post", "/api/common/feature/add"], ["delete", "/api/common/feature/delete/000000000000000000000000"],
];

test("admin routes refuse visitors and ordinary customers", async () => {
  const { agent } = await signedIn(app, "customer");
  for (const [method, path] of ADMIN_ROUTES) {
    assert.equal((await request(app)[method](path)).status, 401, `visitor ${method} ${path}`);
    assert.equal((await agent[method](path)).status, 403, `customer ${method} ${path}`);
  }
});

test("admin routes open for admins, and close at once when the role is removed", async () => {
  const { agent, id } = await signedIn(app, "boss", "admin");
  await agent.get("/api/admin/orders/get").expect(200);
  await User.updateOne({ _id: id }, { role: "user" });
  await agent.get("/api/admin/orders/get").expect(403);
});

test("customers cannot read each other's cart, addresses, wishlist or orders", async () => {
  const { agent } = await signedIn(app, "anna");
  const other = String((await createUser("bob"))._id);
  for (const path of [`/api/shop/cart/get/${other}`, `/api/shop/address/get/${other}`, `/api/wishlist/${other}`, `/api/shop/order/list/${other}`]) {
    await agent.get(path).expect(403);
    await request(app).get(path).expect(401);
  }
});

test("Google sign-in needs a genuine Google token, not just an email address", async () => {
  await createUser("boss", "admin");
  await request(app).post("/api/auth/google-login").send({ email: "boss@test.local", userName: "boss" }).expect(401);
  await request(app).post("/api/auth/google-login").send({ idToken: "a.b.c" }).expect(401);
});

test("query operators in the login form are rejected", async () => {
  await request(app).post("/api/auth/login").send({ email: { $ne: null }, password: "x" }).expect(400);
});

test("catalogue is public, leaves out descriptions, and refreshes after an admin edit", async () => {
  const product = await createProduct();
  const first = await request(app).get("/api/shop/products/get").expect(200);
  assert.equal(first.body.data[0].description, undefined);
  assert.match(first.headers["cache-control"], /s-maxage/);
  const { agent } = await signedIn(app, "boss", "admin");
  await agent.put(`/api/admin/products/edit/${product._id}`).send({ totalStock: 0, title: "Renamed" }).expect(200);
  const second = await request(app).get("/api/shop/products/get").expect(200);
  assert.equal(second.body.data[0].title, "Renamed");
  assert.equal(second.body.data[0].totalStock, 0);
  assert.equal(second.body.data[0].price, 500);
  const detail = await request(app).get(`/api/shop/products/get/${product._id}`).expect(200);
  assert.equal(detail.body.data.description, "Cotton");
});

test("private answers are never cacheable", async () => {
  const { agent } = await signedIn(app, "anna");
  const response = await agent.get("/api/auth/check-auth").expect(200);
  assert.match(response.headers["cache-control"], /no-store/);
});

test("health and readiness checks report the database, and every reply carries a request id", async () => {
  const health = await request(app).get("/api/health").expect(200);
  assert.equal(health.body.status, "ok");
  assert.equal(health.body.database, "connected");
  assert.ok(health.headers["x-request-id"]);
  await request(app).get("/api/ready").expect(200, { status: "ready" });
  const missing = await request(app).get("/api/nothing-here").set("X-Request-Id", "abc123").expect(404);
  assert.equal(missing.headers["x-request-id"], "abc123");
});
