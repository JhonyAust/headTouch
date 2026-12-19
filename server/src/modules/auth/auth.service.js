const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const env = require("../../config/env");
const User = require("../users/user.model");
const { HttpError, badRequest, notFound } = require("../../core/errors");
const { text, isId } = require("../../core/validate");
const { verifyFirebaseToken } = require("./firebase");
const { sendResetEmail, sendPasswordChangedEmail } = require("./emails");
const { logger } = require("../../core/logger");

const log = logger("email");

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function cleanEmail(value) {
  const email = text(value, { field: "Email", required: true, max: 200 });
  if (!EMAIL.test(email)) throw badRequest("Please enter a valid email address");
  return email;
}

/** Older accounts may be stored with capital letters, so the exact address is tried first. */
const findByEmail = async (email) =>
  (await User.findOne({ email })) || (await User.findOne({ email: email.toLowerCase() }));

function assertStrongPassword(password) {
  if (typeof password !== "string" || password.length < 8) throw badRequest("Password must be at least 8 characters long");
  if (password.length > 200) throw badRequest("Password is too long");
  if (!/[A-Z]/.test(password)) throw badRequest("Password must contain at least one uppercase letter");
  if (!/\d/.test(password)) throw badRequest("Password must contain at least one digit");
  if (!/[^A-Za-z0-9\s]/.test(password)) throw badRequest("Password must contain at least one special character");
}

async function register(body) {
  const userName = text(body.userName, { field: "User name", required: true, max: 80 });
  const email = cleanEmail(body.email);
  assertStrongPassword(body.password);
  if (await findByEmail(email)) throw badRequest("An account with this email already exists. Please sign in.");
  if (await User.exists({ userName })) throw badRequest("This user name is taken. Please choose another one.");
  await User.create({ userName, email: email.toLowerCase(), password: await bcrypt.hash(body.password, 12) });
}

async function login(body) {
  const user = await findByEmail(cleanEmail(body.email));
  if (!user) throw badRequest("No account found with this email. Please register first.");
  if (!user.password) throw badRequest("This account uses Google. Choose Continue with Google.");
  if (!(await bcrypt.compare(String(body.password || ""), user.password))) {
    throw badRequest("Incorrect password. Please try again.");
  }
  return user;
}

async function loginWithGoogle({ idToken }) {
  const { email, name } = await verifyFirebaseToken(idToken);
  const existing = await findByEmail(email);
  if (existing) return existing;

  let userName = (name || email.split("@")[0]).slice(0, 80);
  if (await User.exists({ userName })) userName = `${userName} ${crypto.randomInt(1000, 9999)}`;
  return User.create({ userName, email: email.toLowerCase(), password: "" });
}

/** The current password hash is part of the key, so a reset link stops working once it is used. */
const resetKey = (user) => `${env.jwtSecret}:reset:${user.password || ""}`;

async function requestReset(body) {
  const user = await findByEmail(cleanEmail(body.email));
  if (!user) throw notFound("No account found with this email address");
  const token = jwt.sign({ userId: String(user._id) }, resetKey(user), { expiresIn: "1h" });
  try {
    await sendResetEmail(user, `${env.clientUrl}/reset-password/${token}`);
  } catch (error) {
    log.error("reset link not sent", { error });
    const failure = new HttpError(502, "The reset email could not be sent. Please try again later.");
    failure.expose = true;
    throw failure;
  }
}

async function readResetToken(token) {
  const userId = jwt.decode(String(token))?.userId;
  const user = isId(userId) ? await User.findById(userId) : null;
  if (!user) throw badRequest("This reset link is not valid");
  try {
    jwt.verify(token, resetKey(user));
  } catch (error) {
    throw badRequest(
      error.name === "TokenExpiredError"
        ? "This reset link has expired. Please request a new one."
        : "This reset link is not valid or was already used"
    );
  }
  return user;
}

async function resetPassword(token, newPassword) {
  const user = await readResetToken(token);
  assertStrongPassword(newPassword);
  user.password = await bcrypt.hash(newPassword, 12);
  await user.save();
  sendPasswordChangedEmail(user).catch((error) => log.error("confirmation not sent", { error }));
}

module.exports = { register, login, loginWithGoogle, requestReset, readResetToken, resetPassword };
