const Product = require("./product.model");
const { notFound } = require("../../core/errors");
const { text, number, id, escapeRegex } = require("../../core/validate");

const SORTS = {
  "price-lowtohigh": { price: 1 },
  "price-hightolow": { price: -1 },
  "title-atoz": { title: 1 },
  "title-ztoa": { title: -1 },
  newest: { createdAt: -1 },
};
const COLLECTION_SORTS = { bestseller: "best", newarrival: "new", limited: "limited" };
/** Lists leave out the long description; the product page loads it. */
const LIST_FIELDS = "-description -__v -updatedAt";

const csv = (value) => text(value, { max: 300 }).split(",").filter(Boolean);

function list({ category, brand, sortBy }) {
  const sortKey = text(sortBy, { max: 30 });
  const filter = {};
  if (csv(category).length) filter.category = { $in: csv(category) };
  if (csv(brand).length) filter.brand = { $in: csv(brand) };
  if (COLLECTION_SORTS[sortKey]) filter.category = COLLECTION_SORTS[sortKey];
  const sort = COLLECTION_SORTS[sortKey] ? SORTS.newest : SORTS[sortKey] || SORTS["price-lowtohigh"];
  return Product.find(filter).select(LIST_FIELDS).sort(sort).lean();
}

async function details(productId) {
  const product = await Product.findById(id(productId, "Product")).select("-__v").lean();
  if (!product) throw notFound("Product not found");
  return product;
}

function search(keyword) {
  const match = new RegExp(escapeRegex(text(keyword, { field: "Keyword", required: true, max: 100 })), "i");
  return Product.find({ $or: [{ title: match }, { description: match }, { category: match }, { brand: match }] })
    .select(LIST_FIELDS)
    .limit(200)
    .lean();
}

/** Only fields present in the request are returned, so a partial edit leaves the rest alone. */
function readForm(body, { partial }) {
  const out = {};
  const has = (key) => !partial || body[key] !== undefined;
  if (has("title")) out.title = text(body.title, { field: "Title", required: true, max: 300 });
  if (has("description")) out.description = text(body.description, { field: "Description", max: 20_000 });
  if (has("category")) out.category = text(body.category, { field: "Category", required: true, max: 60 });
  if (body.brand !== undefined) out.brand = text(body.brand, { field: "Brand", max: 100 });
  if (has("price")) out.price = number(body.price, { field: "Price" });
  if (has("salePrice")) out.salePrice = number(body.salePrice, { field: "Sale price", fallback: 0 });
  if (has("totalStock")) out.totalStock = number(body.totalStock, { field: "Total stock", integer: true });
  if (has("images")) {
    out.images = (Array.isArray(body.images) ? body.images : []).map((url) => text(url, { field: "Image", max: 1000 })).filter(Boolean);
  }
  if (Array.isArray(body.sizes)) {
    out.sizes = body.sizes.map((size) => ({
      value: text(size?.value, { field: "Size", required: true, max: 20 }),
      stock: number(size?.stock, { field: "Size stock", fallback: 1 }),
    }));
  }
  return out;
}

const listForAdmin = () => Product.find().select("-__v").sort({ createdAt: -1 }).lean();
const create = (body) => Product.create({ ...readForm(body, { partial: false }), averageReview: 0 });

async function update(productId, body) {
  const changes = readForm(body, { partial: true });
  const product = await Product.findByIdAndUpdate(id(productId, "Product"), changes, { new: true }).lean();
  if (!product) throw notFound("Product not found");
  return product;
}

async function remove(productId) {
  if (!(await Product.findByIdAndDelete(id(productId, "Product")))) throw notFound("Product not found");
}

module.exports = { list, details, search, listForAdmin, create, update, remove };
