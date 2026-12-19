const mongoose = require("mongoose");
const { badRequest } = require("./errors");

/** Trims a text value. Objects are rejected so query operators ({ $ne: … }) never reach MongoDB. */
function text(value, { field = "Value", required = false, max = 5000 } = {}) {
  if (value === undefined || value === null) value = "";
  if (typeof value === "number") value = String(value);
  if (typeof value !== "string") throw badRequest(`${field} is invalid`);
  const result = value.trim();
  if (required && !result) throw badRequest(`${field} is required`);
  if (result.length > max) throw badRequest(`${field} is too long`);
  return result;
}

function number(value, { field = "Value", min = 0, max = 1e9, integer = false, fallback } = {}) {
  if (value === undefined || value === null || value === "") {
    if (fallback !== undefined) return fallback;
    throw badRequest(`${field} is required`);
  }
  const result = Number(value);
  if (!Number.isFinite(result) || result < min || result > max || (integer && !Number.isInteger(result))) {
    throw badRequest(`${field} is not valid`);
  }
  return result;
}

const isId = (value) => typeof value === "string" && mongoose.isValidObjectId(value) && value.length === 24;

function id(value, field = "Id") {
  if (!isId(value)) throw badRequest(`${field} is not valid`);
  return value;
}

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const escapeHtml = (value = "") =>
  String(value).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

module.exports = { text, number, id, isId, escapeRegex, escapeHtml };
