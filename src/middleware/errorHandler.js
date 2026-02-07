const ApiError = require("../utils/ApiError");
const { ZodError } = require("zod");

module.exports = function errorHandler(err, req, res, next) {
  if (err instanceof ZodError) {
    return res.status(400).json({
      ok: false,
      message: "Validation error",
      errors: err.issues.map((i) => ({
        path: i.path.join("."),
        message: i.message
      }))
    });
  }

  if (err && err.code === 11000) {
    return res.status(409).json({
      ok: false,
      message: "Duplicate key error",
      details: err.keyValue
    });
  }

  if (err instanceof ApiError) {
    return res.status(err.statusCode).json({
      ok: false,
      message: err.message,
      details: err.details
    });
  }

  console.error(err);
  return res.status(500).json({ ok: false, message: "Internal server error" });
};
