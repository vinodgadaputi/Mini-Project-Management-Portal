// File: backend/routes/authRoutes.js
// Express router for authentication endpoints: register and login.

'use strict';

const { Router } = require('express');
const {
  registerUser,
  loginUser,
  registerValidators,
  loginValidators,
} = require('../controllers/authController');

const router = Router();

/**
 * @route   POST /api/auth/register
 * @desc    Register a brand-new user account.
 * @access  Public
 *
 * Middleware chain:
 *  1. registerValidators — express-validator rules (name, email, password).
 *  2. registerUser       — controller that validates, creates user, returns JWT.
 */
router.post('/register', registerValidators, registerUser);

/**
 * @route   POST /api/auth/login
 * @desc    Authenticate an existing user and return a JWT.
 * @access  Public
 *
 * Middleware chain:
 *  1. loginValidators — express-validator rules (email, password).
 *  2. loginUser       — controller that validates, checks credentials, returns JWT.
 */
router.post('/login', loginValidators, loginUser);

module.exports = router;
