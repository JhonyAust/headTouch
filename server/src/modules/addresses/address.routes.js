const router = require("express").Router();
const Address = require("./address.model");
const { handle, notFound } = require("../../core/errors");
const { id, text } = require("../../core/validate");
const { requireSelf } = require("../../middleware/auth");

const own = requireSelf((req) => req.params.userId);
const missing = () => notFound("Address not found");

const readForm = (body) => ({
  name: text(body.name, { field: "Name", required: true, max: 120 }),
  address: text(body.address, { field: "Address", required: true, max: 500 }),
  city: text(body.city, { field: "City", required: true, max: 100 }),
  pincode: text(body.pincode, { field: "Postal code", required: true, max: 20 }),
  phone: text(body.phone, { field: "Phone", required: true, max: 20 }),
  notes: text(body.notes, { field: "Notes", max: 1000 }),
});

router.post("/add", requireSelf((req) => req.body.userId), handle(async (req, res) => {
  const data = await Address.create({ userId: req.user.id, ...readForm(req.body) });
  res.status(201).json({ success: true, data });
}));
router.get("/get/:userId", own, handle(async (req, res) => {
  res.json({ success: true, data: await Address.find({ userId: req.user.id }).lean() });
}));
router.put("/update/:userId/:addressId", own, handle(async (req, res) => {
  const filter = { _id: id(req.params.addressId), userId: req.user.id };
  const data = await Address.findOneAndUpdate(filter, readForm(req.body), { new: true });
  if (!data) throw missing();
  res.json({ success: true, data });
}));
router.delete("/delete/:userId/:addressId", own, handle(async (req, res) => {
  if (!(await Address.findOneAndDelete({ _id: id(req.params.addressId), userId: req.user.id }))) throw missing();
  res.json({ success: true, message: "Address deleted" });
}));

module.exports = router;
