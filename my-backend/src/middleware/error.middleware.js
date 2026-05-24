const AppError = require('../utils/AppError.util');

// Handle invalid Mongo ObjectId
const handleCastErrorDB = (err) =>
  new AppError(`Invalid ${err.path}: ${err.value}`, 400);

// Handle duplicate field (e.g. email already exists)
const handleDuplicateFieldsDB = (err) => {
  const value = err.errmsg?.match(/(["'])(\\?.)*?\1/)?.[0];
  return new AppError(`Duplicate field value: ${value}. Use another value.`, 400);
};

// Handle Mongoose validation error
const handleValidationErrorDB = (err) => {
  const errors = Object.values(err.errors).map((el) => el.message);
  return new AppError(`Invalid input: ${errors.join('. ')}`, 400);
};

// Handle invalid JWT
const handleJWTError = () =>
  new AppError('Invalid token. Please log in again.', 401);

// Handle expired JWT
const handleJWTExpiredError = () =>
  new AppError('Token expired. Please log in again.', 401);

// ─── Main Error Middleware ──────────────────────────────────────────────────
const globalErrorHandler = (err, req, res, next) => {
  err.statusCode = err.statusCode || 500;
  err.status = err.status || 'error';

  let error = { ...err, message: err.message };

  if (error.name === 'CastError')            error = handleCastErrorDB(error);
  if (error.code === 11000)                  error = handleDuplicateFieldsDB(error);
  if (error.name === 'ValidationError')      error = handleValidationErrorDB(error);
  if (error.name === 'JsonWebTokenError')    error = handleJWTError();
  if (error.name === 'TokenExpiredError')    error = handleJWTExpiredError();

  // Operational (known) error — send friendly message
  if (error.isOperational) {
    return res.status(error.statusCode).json({
      success: false,
      message: error.message,
    });
  }

  // Programming or unknown error — don't leak details
  console.error('💥 UNHANDLED ERROR:', err);
  return res.status(500).json({
    success: false,
    message: 'Something went wrong. Please try again later.',
  });
};

module.exports = globalErrorHandler;