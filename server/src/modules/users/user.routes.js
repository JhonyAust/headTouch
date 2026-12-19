const router = require("express").Router();
const User = require("./user.model");
const { handle } = require("../../core/errors");
const { requireAdmin } = require("../../middleware/auth");

router.use(requireAdmin);

router.get("/", handle(async (_req, res) => {
  const users = await User.find().select("-password -__v").sort({ createdAt: -1 }).lean();
  res.json({ success: true, data: users });
}));

router.get("/stats/weekly", handle(async (_req, res) => {
  const now = Date.now();
  const week = 7 * 86_400_000;
  const [thisWeekUsers, lastWeekUsers] = await Promise.all([
    User.countDocuments({ createdAt: { $gte: new Date(now - week) } }),
    User.countDocuments({ createdAt: { $gte: new Date(now - 2 * week), $lt: new Date(now - week) } }),
  ]);
  const percentChange = lastWeekUsers ? ((thisWeekUsers - lastWeekUsers) / lastWeekUsers) * 100 : thisWeekUsers ? 100 : 0;
  res.json({ success: true, data: { thisWeekUsers, lastWeekUsers, percentChange: percentChange.toFixed(2) } });
}));

module.exports = router;
