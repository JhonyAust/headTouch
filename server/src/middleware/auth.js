const jwt = require("jsonwebtoken");
const env = require("../config/env");
const User = require("../modules/users/user.model");
const { unauthorized, forbidden, handle } = require("../core/errors");

const COOKIE = "token";
const cookieOptions = { httpOnly: true, secure: env.isProd, sameSite: "lax", path: "/" };

const toSessionUser = (user) => ({
  id: String(user._id),
  role: user.role,
  email: user.email,
  userName: user.userName,
});

function startSession(res, user) {
  const token = jwt.sign({ ...toSessionUser(user), use: "session" }, env.jwtSecret, { expiresIn: `${env.sessionDays}d` });
  res.cookie(COOKIE, token, { ...cookieOptions, maxAge: env.sessionDays * 86_400_000 });
}

const endSession = (res) => res.clearCookie(COOKIE, cookieOptions);

function readSession(token) {
  try {
    const payload = jwt.verify(token, env.jwtSecret);
    return payload.use === "session" ? payload : null;
  } catch {
    return null;
  }
}

/** Attaches req.user when a valid session cookie is present. Never blocks the request. */
function loadUser(req, _res, next) {
  req.user = req.cookies?.[COOKIE] ? readSession(req.cookies[COOKIE]) : null;
  next();
}

const requireUser = (req, _res, next) => next(req.user ? undefined : unauthorized());

/** The role is checked against the database, so removing an admin takes effect immediately. */
const isAdmin = async (session) =>
  Boolean(session && (await User.exists({ _id: session.id, role: "admin" })));

const requireAdmin = handle(async (req, _res, next) => {
  if (!req.user) throw unauthorized();
  if (!(await isAdmin(req.user))) throw forbidden("Admins only");
  next();
});

/** Customers may only read and change their own records. `pick` returns the user id in the request. */
const requireSelf = (pick) => (req, _res, next) => {
  if (!req.user) return next(unauthorized());
  return next(pick(req) === req.user.id ? undefined : forbidden());
};

module.exports = {
  COOKIE, toSessionUser, startSession, endSession, readSession, loadUser, requireUser, isAdmin, requireAdmin, requireSelf,
};
