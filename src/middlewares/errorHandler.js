import { env } from '../config/env.js';
import { ApiError } from '../utils/apiResponse.js';

export function notFoundHandler(req, res) {
  res.status(404).json({ success: false, message: `Route not found: ${req.method} ${req.originalUrl}` });
}

// Centralized error handler. Never leaks stack traces in production.
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  let statusCode = 500;
  let message = 'Internal server error';
  let details;

  if (err instanceof ApiError) {
    statusCode = err.statusCode;
    message = err.message;
    details = err.details;
  } else if (err.name === 'ValidationError') {
    statusCode = 422;
    message = err.message;
  } else if (err.code === 11000) {
    statusCode = 409;
    message = 'A record with these details already exists';
  } else if (err.name === 'CastError') {
    statusCode = 400;
    message = 'Invalid identifier';
  }

  if (statusCode === 500) {
    console.error(err);
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(details ? { details } : {}),
    ...(!env.isProduction && statusCode === 500 ? { stack: err.stack } : {}),
  });
}
