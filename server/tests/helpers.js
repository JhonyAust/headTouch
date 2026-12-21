process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "test-secret";
process.env.MONGO = "unused-in-tests";
process.env.BREVO_API_KEY = "";
process.env.PARTNER_KEYS = "sperolife=test-key-sperolife-0123456789abcdef0123,other=test-key-other-shop-0123456789abcdef01234";
for (const key of Object.keys(process.env)) if (key.startsWith("R2_")) process.env[key] = "";
for (const key of ["R2_ACCOUNT_ID", "R2_ENDPOINT", "R2_ACCESS_KEY_ID", "R2_SECRET_ACCESS_KEY", "R2_BUCKET", "R2_PUBLIC_URL"]) process.env[key] = "";

const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");
const supertest = require("supertest");
const { createApp } = require("../src/app");
const { clearStoreCache } = require("../src/core/storeCache");
const { forgetSettings } = require("../src/modules/settings/setting.service");
const User = require("../src/modules/users/user.model");
const Product = require("../src/modules/products/product.model");

const PASSWORD = "Passw0rd!";
const ADDRESS = { name: "Buyer", phone: "01712345678", address: "House 1", city: "Dhaka", pincode: "1205" };
let mongo;

async function start() {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri("test"));
  return createApp();
}
async function reset() {
  clearStoreCache();
  forgetSettings();
  await mongoose.connection.db.dropDatabase();
}
async function stop() {
  await mongoose.disconnect();
  await mongo.stop();
}
const createUser = (name, role = "user") =>
  User.create({ userName: name, email: `${name}@test.local`, role, password: bcrypt.hashSync(PASSWORD, 4) });

async function signedIn(app, name, role) {
  const user = await createUser(name, role);
  const agent = supertest.agent(app);
  await agent.post("/api/auth/login").send({ email: user.email, password: PASSWORD }).expect(200);
  return { agent, id: String(user._id), user };
}
const createProduct = (extra = {}) =>
  Product.create({ title: "Classic Cap", description: "Cotton", category: "new", price: 500, salePrice: 400, totalStock: 5, images: ["https://img.test/a.png"], ...extra });

module.exports = { start, reset, stop, createUser, signedIn, createProduct, PASSWORD, ADDRESS, request: supertest };
