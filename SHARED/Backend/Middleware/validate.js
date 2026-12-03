// [SHARED] Runs a validator(req) that returns an array of { field, message }.
const ApiError = require('../Utils/ApiError');

module.exports = function validate(validator) {
  return function validateRequest(req, res, next) {
    const errors = validator(req) || [];
    if (errors.length > 0) {
      return next(new ApiError(400, 'Validation failed', errors));
    }
    return next();
  };
};
