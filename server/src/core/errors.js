const { logger } = require("./logger");

const log = logger("error");

class HttpError extends Error {
  constructor(status, message, extra) {
    super(message);
    this.status = status;
    this.extra = extra;
  }
}

const badRequest = (message, extra) => new HttpError(400, message, extra);
const unauthorized = (message = "Please sign in to continue") => new HttpError(401, message);
const forbidden = (message = "You do not have access to this") => new HttpError(403, message);
const notFound = (message = "Not found") => new HttpError(404, message);

/** Express 4 does not catch rejected promises; this forwards them to the error handler. */
const handle = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

function notFoundHandler(_req, _res, next) {
  next(notFound("Route not found"));
}

function errorHandler(err, req, res, _next) {
  let status = err.status || err.statusCode || 500;
  let message = err.message;

  if (err.name === "CastError" || err.name === "ValidationError") {
    status = 400;
    message = err.name === "CastError" ? "Invalid id" : Object.values(err.errors)[0]?.message || "Invalid data";
  } else if (err.code === 11000) {
    status = 409;
    message = `This ${Object.keys(err.keyPattern || {})[0] || "value"} is already in use`;
  } else if (err.code === "LIMIT_FILE_SIZE") {
    status = 413;
    message = "This image is too large";
  }

  if (status >= 500 && !err.expose) {
    log.error("unhandled error", { id: req.id, method: req.method, path: req.originalUrl.split("?")[0], error: err });
    message = "Something went wrong. Please try again.";
  }
  res.status(status).json({ success: false, message, ...err.extra, ...(status >= 500 && req.id && { requestId: req.id }) });
}

module.exports = { HttpError, badRequest, unauthorized, forbidden, notFound, handle, notFoundHandler, errorHandler };
