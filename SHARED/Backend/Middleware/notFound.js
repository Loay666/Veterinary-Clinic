// [SHARED] 404 fallback for unknown routes.
const ApiError = require('../Utils/ApiError');

module.exports = function notFound(req, res, next) {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
};
