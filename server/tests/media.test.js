const { after, before, beforeEach, test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const path = require("node:path");
const mongoose = require("mongoose");
const sharp = require("sharp");
const { start, reset, stop, signedIn, createProduct, request } = require("./helpers");
const { clearStoreCache } = require("../src/core/storeCache");
const { UPLOAD_DIR } = require("../src/storage/drivers");

const picture = () => sharp({ create: { width: 2000, height: 1000, channels: 3, background: "#EE751A" } }).png().toBuffer();
const fileOf = (url) => path.join(UPLOAD_DIR, url.split("/uploads/")[1]);

let app;
const made = [];
before(async () => {
  app = await start();
});
beforeEach(reset);
after(async () => {
  for (const url of made) for (const size of ["full", "medium", "thumb"]) await fs.rm(fileOf(url.replace("-full", `-${size}`)), { force: true });
  await stop();
});

test("an upload becomes three WebP sizes; other files are refused", async () => {
  const { agent } = await signedIn(app, "boss", "admin");
  const { body } = await agent.post("/api/admin/products/upload-image").attach("my_file", await picture(), "cap.png").expect(200);
  const url = body.result.secure_url;
  made.push(url);
  const widths = [];
  for (const size of ["full", "medium", "thumb"]) {
    const meta = await sharp(await fs.readFile(fileOf(url.replace("-full", `-${size}`)))).metadata();
    assert.equal(meta.format, "webp");
    widths.push(meta.width);
  }
  assert.deepEqual(widths, [1600, 800, 400]);
  await agent.post("/api/admin/products/upload-image").attach("my_file", Buffer.from("<svg/>"), "x.png").expect(400);
});

test("saving other fields leaves the stored photo addresses alone", async () => {
  const { agent } = await signedIn(app, "boss", "admin");
  const product = await createProduct({ images: ["https://old.example/a.png"] });
  await agent.put(`/api/admin/products/edit/${product._id}`).send({ totalStock: 7 }).expect(200);
  const saved = await mongoose.connection.db.collection("products").findOne({ _id: product._id });
  assert.equal(saved.totalStock, 7);
  assert.deepEqual(saved.images, ["https://old.example/a.png"]);
});

test("a banner can carry a phone version, set and removed by admins only", async () => {
  const { agent: admin } = await signedIn(app, "boss", "admin");
  const { agent: customer } = await signedIn(app, "shopper");
  const { body } = await admin.post("/api/common/feature/add").send({ image: "https://media.test/a-full.webp" }).expect(201);
  const path = `/api/common/feature/edit/${body.data._id}`;
  await request(app).put(path).send({ mobileImage: "https://media.test/p-full.webp" }).expect(401);
  await customer.put(path).send({ mobileImage: "https://media.test/p-full.webp" }).expect(403);
  await admin.put(path).send({ mobileImage: "https://media.test/p-full.webp" }).expect(200);
  clearStoreCache();
  const listed = (await request(app).get("/api/common/feature/get").expect(200)).body.data[0];
  assert.equal(listed.mobileImage, "https://media.test/p-full.webp");
  await admin.put(path).send({ mobileImage: "" }).expect(200);
  await admin.put("/api/common/feature/edit/000000000000000000000000").send({ mobileImage: "" }).expect(404);
});
