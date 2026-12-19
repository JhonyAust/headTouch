const router = require("express").Router();
const service = require("./cart.service");
const { handle } = require("../../core/errors");
const { requireSelf } = require("../../middleware/auth");

const own = requireSelf((req) => req.params.userId);
const ownBody = requireSelf((req) => req.body.userId);
const reply = (run) => handle(async (req, res) => res.json({ success: true, data: await run(req) }));

router.get("/get/:userId", own, reply((req) => service.getCart(req.user.id)));
router.post("/add", ownBody, reply((req) => service.addItem(req.user.id, req.body)));
router.put("/update-cart", ownBody, reply((req) => service.setQuantity(req.user.id, req.body)));
router.delete("/:userId/:productId", own, reply((req) => service.removeItem(req.user.id, req.params.productId)));

module.exports = router;
