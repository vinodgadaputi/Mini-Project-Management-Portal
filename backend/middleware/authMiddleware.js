// File: backend/middleware/authMiddleware.js
// JWT authentication middleware — protects private routes.

'use strict';

const jwt = require('jsonwebtoken');

/**
 * Express middleware that enforces JWT authentication on protected routes.
 *
 * Expects the client to send a header in the form:
 *   Authorization: Bearer <token>
 *
 * On success, the decoded JWT payload is attached to `req.user` so that
 * downstream controllers can access the authenticated user's ID.
 *
 * On failure, responds immediately with HTTP 401 and a JSON error body.
 *
 * @async
 * @function protect
 * @param {import('express').Request}  req  - Express request object.
 * @param {import('express').Response} res  - Express response object.
 * @param {import('express').NextFunction} next - Express next middleware function.
 * @returns {Promise<void>}
 */
async function protect(req, res, next) {
  try {
    const authHeader = req.headers.authorization;

    // -----------------------------------------------------------------------
    // 1. Verify that an Authorization header with a Bearer token was provided.
    // -----------------------------------------------------------------------
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'No token provided. Authorization denied.',
      });
    }

    // Extract the raw token string after "Bearer ".
    const token = authHeader.split(' ')[1];

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'No token provided. Authorization denied.',
      });
    }

    // -----------------------------------------------------------------------
    // 2. Verify and decode the token using the application's JWT secret.
    //    jwt.verify() throws if the token is invalid or expired.
    // -----------------------------------------------------------------------
    const secret = process.env.JWT_SECRET;

    if (!secret) {
      // Configuration error — should never happen in a correctly set-up env.
      console.error('[Auth] JWT_SECRET is not defined in environment variables.');
      return res.status(500).json({
        success: false,
        message: 'Server configuration error.',
      });
    }

    const decoded = jwt.verify(token, secret);

    // -----------------------------------------------------------------------
    // 3. Attach the decoded payload to the request object.
    //    Controllers can read req.user.id to identify the caller.
    // -----------------------------------------------------------------------
    req.user = decoded;

    next();
  } catch (err) {
    // jwt.verify() throws JsonWebTokenError for invalid signatures and
    // TokenExpiredError for expired tokens — both result in 401.
    return res.status(401).json({
      success: false,
      message: 'Token is not valid or has expired. Please log in again.',
    });
  }
}

module.exports = { protect };
