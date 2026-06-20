// File: backend/middleware/errorMiddleware.js
// Global Express error-handling middleware for the Task Manager API.

'use strict';

/**
 * Extracts a human-readable field name from a Mongoose duplicate-key error.
 *
 * Mongoose duplicate key errors include a `keyValue` object whose first key
 * is the field that caused the collision (e.g. `{ email: 'foo@bar.com' }`).
 *
 * @param {Object} err - The raw Mongoose / MongoDB error object.
 * @returns {string} The name of the duplicate field, or 'field' as a fallback.
 */
function extractDuplicateField(err) {
  if (err.keyValue && typeof err.keyValue === 'object') {
    return Object.keys(err.keyValue)[0];
  }
  // Fallback: parse the error message for the value in quotes.
  const match = err.message.match(/(["'])(\\?.)*?\1/);
  return match ? match[0] : 'field';
}

/**
 * Global Express error handler.
 *
 * Must be registered AFTER all routes and other middleware so that Express
 * recognises it as a 4-argument error handler.
 *
 * Handles the following error categories:
 *  - Mongoose CastError        → 400 (invalid ObjectId / type mismatch)
 *  - Mongoose duplicate key    → 400 (unique index violation, code 11000)
 *  - Mongoose ValidationError  → 400 (schema-level validation failures)
 *  - JWT JsonWebTokenError     → 401 (tampered / malformed token)
 *  - JWT TokenExpiredError     → 401 (token past its expiry)
 *  - Everything else           → 500 (unexpected server error)
 *
 * In development mode the stack trace is included in the response to aid
 * debugging. It is omitted in production to avoid leaking internals.
 *
 * @param {Error}                        err  - The error object passed via next(err).
 * @param {import('express').Request}    req  - Express request object (unused but required by signature).
 * @param {import('express').Response}   res  - Express response object.
 * @param {import('express').NextFunction} _next - Express next function (required by 4-arg signature).
 * @returns {void}
 */
function errorHandler(err, req, res, _next) {
  // Default to the status code already set on the response (if any), otherwise 500.
  let statusCode = res.statusCode && res.statusCode !== 200 ? res.statusCode : 500;
  let message = err.message || 'Internal Server Error';

  // -------------------------------------------------------------------------
  // Mongoose CastError — e.g. an invalid MongoDB ObjectId in a route param.
  // -------------------------------------------------------------------------
  if (err.name === 'CastError') {
    statusCode = 400;
    message = `Invalid value for field '${err.path}': ${err.value}`;
  }

  // -------------------------------------------------------------------------
  // MongoDB duplicate key error (unique index violation).
  // -------------------------------------------------------------------------
  if (err.code === 11000) {
    statusCode = 400;
    const field = extractDuplicateField(err);
    message = `Duplicate value: a record with this '${field}' already exists.`;
  }

  // -------------------------------------------------------------------------
  // Mongoose ValidationError — one or more schema-level validations failed.
  // -------------------------------------------------------------------------
  if (err.name === 'ValidationError') {
    statusCode = 400;
    // Collect all individual validation messages into a single string.
    const messages = Object.values(err.errors).map((e) => e.message);
    message = messages.join(' | ');
  }

  // -------------------------------------------------------------------------
  // JWT errors.
  // -------------------------------------------------------------------------
  if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Invalid token. Please log in again.';
  }

  if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Your session has expired. Please log in again.';
  }

  // -------------------------------------------------------------------------
  // Always log unexpected 5xx errors for server-side visibility.
  // -------------------------------------------------------------------------
  if (statusCode >= 500) {
    console.error(`[ErrorHandler] ${err.stack || err.message}`);
  }

  // -------------------------------------------------------------------------
  // Build and send the response body.
  // -------------------------------------------------------------------------
  const body = {
    success: false,
    message,
  };

  // Include the stack trace only in development to avoid leaking internals.
  if (process.env.NODE_ENV === 'development' && err.stack) {
    body.stack = err.stack;
  }

  res.status(statusCode).json(body);
}

module.exports = errorHandler;
