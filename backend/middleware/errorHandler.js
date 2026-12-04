const { validationResult } = require('express-validator');

function handleValidationErrors(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      message: errors.array()[0].msg,
      errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
    });
  }
  next();
}

const DB_CONNECTIVITY_CODES = new Set([
  'ER_ACCESS_DENIED_ERROR',
  'ECONNREFUSED',
  'ER_BAD_DB_ERROR',
  'ER_NO_SUCH_TABLE',
  'PROTOCOL_CONNECTION_LOST',
  'ETIMEDOUT',
]);

function errorHandler(err, req, res, next) {
  const isDbConnectivity = DB_CONNECTIVITY_CODES.has(err?.code);
  const statusCode =
    err.statusCode ||
    (err.code === 'LIMIT_FILE_SIZE' ? 400 : isDbConnectivity ? 503 : 500);

  let message;
  if (err.code === 'LIMIT_FILE_SIZE') {
    message = 'Uploaded image exceeds the 5MB size limit.';
  } else if (isDbConnectivity) {
    message =
      'Database connection error. Please ensure MySQL is running, credentials in backend/.env are valid, and the database is initialized.';
  } else {
    message = err.message || 'An unexpected server error occurred.';
  }

  if (statusCode >= 500) {
    console.error('[Server Error]', err);
  }

  res.status(statusCode).json({
    message,
  });
}

module.exports = {
  handleValidationErrors,
  errorHandler,
};
