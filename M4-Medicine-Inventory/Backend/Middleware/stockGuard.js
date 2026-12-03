// [M4] Guard for stock updates: validates the quantity and normalizes it to a number.
const ApiError = require('../../../SHARED/Backend/Utils/ApiError');
const { stock } = require('../Validation/medicines.validation');

module.exports = function stockGuard(req, res, next) {
  const errors = stock(req);
  if (errors.length > 0) {
    return next(new ApiError(400, 'Validation failed', errors));
  }
  req.body.quantity = Number(req.body.quantity);
  return next();
};
