/**
 * Global Error Handler Middleware — Task 5
 *
 * Catches all errors passed via next(err) from route handlers.
 * Handles known error types with specific status codes and messages.
 * Falls back to 500 for unhandled errors.
 *
 * Edge cases handled:
 * - Mongoose validation errors (400)
 * - Mongoose duplicate key errors (400)
 * - Mongoose bad ObjectId (404)
 * - JWT errors (401)
 * - Generic server errors (500)
 */
const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';

  // Mongoose — bad ObjectId (e.g. /users/not-a-valid-id)
  if (err.name === 'CastError') {
    statusCode = 404;
    message = `Resource not found with id: ${err.value}`;
  }

  // Mongoose — validation error (required fields missing, enum mismatch, etc.)
  if (err.name === 'ValidationError') {
    statusCode = 400;
    // Collect all field-level validation messages into one array
    message = Object.values(err.errors).map((e) => e.message);
  }

  // Mongoose — duplicate key (e.g. email already exists)
  if (err.code === 11000) {
    statusCode = 400;
    const field = Object.keys(err.keyValue)[0];
    message = `Duplicate value for field: ${field}. Please use a different value.`;
  }

  // JWT — token malformed or signature invalid
  if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Invalid token. Please log in again.';
  }

  // JWT — token expired
  if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Your session has expired. Please log in again.';
  }

  // Log error in development only
  if (process.env.NODE_ENV === 'development') {
    console.error('💥 Error:', err);
  }

  res.status(statusCode).json({
    success: false,
    error: message,
    // Include stack trace only in development
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};

module.exports = errorHandler;
