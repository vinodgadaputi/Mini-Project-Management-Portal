// File: backend/controllers/authController.js
// Authentication controller — register and login handlers.

'use strict';

const jwt = require('jsonwebtoken');
const { validationResult, body } = require('express-validator');
const User = require('../models/User');

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * Signs a JWT for the given user ID.
 *
 * @param {string|mongoose.Types.ObjectId} userId - The user's MongoDB _id.
 * @returns {string} A signed JWT string.
 */
function signToken(userId) {
  return jwt.sign(
    { id: userId },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRE || '7d' }
  );
}

// ---------------------------------------------------------------------------
// Validation rule sets (exported so routes can mount them inline)
// ---------------------------------------------------------------------------

/**
 * express-validator rules for the register endpoint.
 * @type {import('express-validator').ValidationChain[]}
 */
const registerValidators = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Name is required.')
    .isLength({ min: 2, max: 50 })
    .withMessage('Name must be between 2 and 50 characters.'),

  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required.')
    .isEmail()
    .withMessage('Please provide a valid email address.')
    .normalizeEmail(),

  body('password')
    .notEmpty()
    .withMessage('Password is required.')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters.'),
];

/**
 * express-validator rules for the login endpoint.
 * @type {import('express-validator').ValidationChain[]}
 */
const loginValidators = [
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required.')
    .isEmail()
    .withMessage('Please provide a valid email address.')
    .normalizeEmail(),

  body('password')
    .notEmpty()
    .withMessage('Password is required.'),
];

// ---------------------------------------------------------------------------
// Controllers
// ---------------------------------------------------------------------------

/**
 * @desc    Register a new user account.
 * @route   POST /api/auth/register
 * @access  Public
 *
 * @async
 * @param {import('express').Request}  req - Express request (body: name, email, password).
 * @param {import('express').Response} res - Express response.
 * @param {import('express').NextFunction} next - Express next (for error forwarding).
 * @returns {Promise<void>}
 */
async function registerUser(req, res, next) {
  try {
    // 1. Check express-validator results.
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({
        success: false,
        message: 'Validation failed.',
        errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
      });
    }

    const { name, email, password } = req.body;

    // 2. Guard against duplicate email — return 400 (not 422) as it is a
    //    business-rule conflict, not an input-format error.
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'An account with this email address already exists.',
      });
    }

    // 3. Create the user. The pre-save hook on the User model hashes the
    //    password automatically — we NEVER hash it here manually.
    const user = await User.create({ name, email, password });

    // 4. Issue a JWT for the newly created user.
    const token = signToken(user._id);

    // 5. Respond with the token and a safe (password-less) user object.
    return res.status(201).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        createdAt: user.createdAt,
      },
    });
  } catch (err) {
    next(err);
  }
}

/**
 * @desc    Authenticate an existing user and issue a JWT.
 * @route   POST /api/auth/login
 * @access  Public
 *
 * @async
 * @param {import('express').Request}  req - Express request (body: email, password).
 * @param {import('express').Response} res - Express response.
 * @param {import('express').NextFunction} next - Express next (for error forwarding).
 * @returns {Promise<void>}
 */
async function loginUser(req, res, next) {
  try {
    // 1. Check express-validator results.
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({
        success: false,
        message: 'Validation failed.',
        errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
      });
    }

    const { email, password } = req.body;

    // 2. Fetch the user including the password field (excluded by default).
    const user = await User.findOne({ email }).select('+password');

    // 3. Use the SAME generic error message for "not found" and "wrong password"
    //    to prevent user-enumeration attacks.
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    const passwordMatch = await user.comparePassword(password);
    if (!passwordMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    // 4. Issue a JWT.
    const token = signToken(user._id);

    // 5. Respond with the token and a safe user object.
    return res.status(200).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  registerUser,
  loginUser,
  registerValidators,
  loginValidators,
};
