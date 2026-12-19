const router = require("express").Router();
const service = require("./auth.service");
const { handle } = require("../../core/errors");
const { startSession, endSession, toSessionUser } = require("../../middleware/auth");
const { authLimiter, emailLimiter } = require("../../middleware/rateLimit");

const signIn = (message, authenticate) =>
  handle(async (req, res) => {
    const user = await authenticate(req.body);
    startSession(res, user);
    res.json({ success: true, message, user: toSessionUser(user) });
  });

router.post("/register", authLimiter, handle(async (req, res) => {
  await service.register(req.body);
  res.json({ success: true, message: "Account created. Please sign in." });
}));
router.post("/login", authLimiter, signIn("Signed in", service.login));
router.post("/google-login", authLimiter, signIn("Signed in with Google", service.loginWithGoogle));

router.post("/logout", (_req, res) => {
  endSession(res);
  res.json({ success: true, message: "Signed out" });
});

router.get("/check-auth", (req, res) => {
  if (!req.user) return res.json({ success: false, user: null }); // a visitor, not an error
  const { id, role, email, userName } = req.user;
  return res.json({ success: true, user: { id, role, email, userName } });
});

router.post("/forgot-password", emailLimiter, handle(async (req, res) => {
  await service.requestReset(req.body);
  res.json({ success: true, message: "Password reset link sent to your email." });
}));
router.get("/verify-reset-token/:token", handle(async (req, res) => {
  const user = await service.readResetToken(req.params.token);
  res.json({ success: true, email: user.email });
}));
router.post("/reset-password/:token", authLimiter, handle(async (req, res) => {
  await service.resetPassword(req.params.token, req.body.newPassword);
  res.json({ success: true, message: "Password changed. You can now sign in." });
}));

module.exports = router;
