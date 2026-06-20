// File: backend/models/User.js
// Mongoose User schema with password hashing and comparison helpers.

'use strict';

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

/**
 * @typedef {Object} UserDocument
 * @property {string}   name      - Full name of the user.
 * @property {string}   email     - Unique, lowercase email address.
 * @property {string}   password  - Bcrypt-hashed password (never stored plain).
 * @property {Date}     createdAt - Timestamp of account creation.
 */

/**
 * Mongoose schema definition for a User.
 */
const userSchema = new mongoose.Schema(
  {
    /**
     * User's full name.
     * Must be between 2 and 50 characters and is auto-trimmed.
     */
    name: {
      type: String,
      required: [true, 'Name is required.'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters.'],
      maxlength: [50, 'Name cannot exceed 50 characters.'],
    },

    /**
     * User's email address — used as the login identifier.
     * Stored as lowercase to ensure case-insensitive uniqueness.
     */
    email: {
      type: String,
      required: [true, 'Email is required.'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^\S+@\S+\.\S+$/,
        'Please provide a valid email address.',
      ],
    },

    /**
     * Bcrypt-hashed password.
     * The raw password is NEVER stored — hashing is done in the pre-save hook.
     */
    password: {
      type: String,
      required: [true, 'Password is required.'],
      minlength: [6, 'Password must be at least 6 characters.'],
    },

    /**
     * Timestamp when the user account was created.
     */
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    // Disable automatic __v versioning key in output via toJSON transform below.
    versionKey: '__v',
  }
);

// ---------------------------------------------------------------------------
// Pre-save hook — hash the password before persisting to the database.
// ---------------------------------------------------------------------------

/**
 * Mongoose pre-save middleware.
 * Hashes the user's password using bcrypt with 12 salt rounds whenever
 * the password field has been modified (creation or explicit update).
 *
 * @this {UserDocument & mongoose.Document}
 * @param {Function} next - Mongoose middleware next function.
 */
userSchema.pre('save', async function (next) {
  // Only hash when the password field has actually changed.
  if (!this.isModified('password')) {
    return next();
  }

  try {
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (err) {
    next(err);
  }
});

// ---------------------------------------------------------------------------
// Instance Methods
// ---------------------------------------------------------------------------

/**
 * Compares a plain-text candidate password against the stored bcrypt hash.
 *
 * @async
 * @function comparePassword
 * @param {string} candidatePassword - The plain-text password supplied by the user.
 * @returns {Promise<boolean>} `true` if the passwords match, `false` otherwise.
 */
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// ---------------------------------------------------------------------------
// toJSON transform — strip sensitive / internal fields from serialised output.
// ---------------------------------------------------------------------------

userSchema.set('toJSON', {
  /**
   * Removes `password` and `__v` from any JSON representation of a User document.
   *
   * @param {mongoose.Document} _doc  - The raw Mongoose document (unused).
   * @param {Object}            ret   - The plain object that will be serialised.
   * @returns {Object} The sanitised plain object.
   */
  transform(_doc, ret) {
    delete ret.password;
    delete ret.__v;
    return ret;
  },
});

/**
 * Mongoose model for the User collection.
 * @type {mongoose.Model<UserDocument>}
 */
const User = mongoose.model('User', userSchema);

module.exports = User;
