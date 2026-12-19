const Coupon = require("./coupon.model");
const { badRequest, notFound } = require("../../core/errors");
const { id, number, text, escapeRegex } = require("../../core/validate");

/** Finds a usable coupon. Capital and small letters are treated the same. */
async function findValid(rawCode) {
  const code = text(rawCode, { field: "Coupon code", required: true, max: 60 });
  const coupon =
    (await Coupon.findOne({ code, isActive: true }).lean()) ||
    (await Coupon.findOne({ code: new RegExp(`^${escapeRegex(code)}$`, "i"), isActive: true }).lean());
  if (!coupon) throw notFound("This coupon code is not valid");
  if (coupon.expiryDate && coupon.expiryDate < new Date()) throw badRequest("This coupon has expired");
  return coupon;
}

function readForm(body) {
  const expiry = text(body.expiryDate, { field: "Expiry date", max: 40 });
  const expiryDate = expiry ? new Date(expiry) : null;
  if (expiryDate && Number.isNaN(expiryDate.getTime())) throw badRequest("Expiry date is not valid");
  const form = {
    name: text(body.name, { field: "Coupon name", required: true, max: 120 }),
    code: text(body.code, { field: "Coupon code", required: true, max: 60 }),
    discountPercentage: number(body.discountPercentage, { field: "Discount", min: 1, max: 100 }),
    expiryDate,
  };
  if (typeof body.isActive === "boolean") form.isActive = body.isActive;
  return form;
}

const list = () => Coupon.find().sort({ createdAt: -1 }).lean();
const create = (body) => Coupon.create(readForm(body));

async function update(couponId, body) {
  const coupon = await Coupon.findByIdAndUpdate(id(couponId, "Coupon"), readForm(body), { new: true }).lean();
  if (!coupon) throw notFound("Coupon not found");
  return coupon;
}

async function remove(couponId) {
  if (!(await Coupon.findByIdAndDelete(id(couponId, "Coupon")))) throw notFound("Coupon not found");
}

module.exports = { findValid, list, create, update, remove };
