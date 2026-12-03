// [SHARED] Converts errors into the standard error envelope.
module.exports = function errorHandler(err, req, res, next) { // eslint-disable-line no-unused-vars
  if (res.headersSent) {
    return next(err);
  }

  // Duplicate unique key (for example a medicine name that already exists).
  if (err && err.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({
      success: false,
      message: 'A record with the same unique value already exists.',
      errors: [],
    });
  }

  // A parent row is still referenced (for example a medicine used by an invoice item).
  if (err && err.code === 'ER_ROW_IS_REFERENCED_2') {
    return res.status(409).json({
      success: false,
      message: 'This record is still referenced by other records and cannot be deleted.',
      errors: [],
    });
  }

  // Database not reachable or misconfigured: return a helpful, non-sensitive hint.
  const dbCodes = [
    'ECONNREFUSED',
    'ETIMEDOUT',
    'ENOTFOUND',
    'ER_ACCESS_DENIED_ERROR',
    'ER_BAD_DB_ERROR',
    'ER_NO_SUCH_TABLE',
  ];
  if (err && dbCodes.includes(err.code)) {
    console.error('[db]', err.code, err.message);
    return res.status(503).json({
      success: false,
      message:
        'Database unavailable. Check DB_* in .env, start MySQL and apply the M4 migration.',
    });
  }

  const statusCode = err.statusCode || 500;

  if (statusCode >= 500) {
    console.error('[error]', err);
  }

  const body = {
    success: false,
    message: statusCode >= 500 ? 'Internal server error' : err.message,
  };
  if (err.errors) {
    body.errors = err.errors;
  }

  return res.status(statusCode).json(body);
};
