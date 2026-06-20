// File: backend/models/Task.js
// Mongoose Task schema linked to a User via userId reference.

'use strict';

const mongoose = require('mongoose');

/**
 * Allowed values for the Task status field.
 * @constant {string[]}
 */
const STATUS_ENUM = ['Pending', 'In Progress', 'Completed'];

/**
 * @typedef {Object} TaskDocument
 * @property {string}                title       - Short, descriptive task title.
 * @property {string}                description - Detailed description (min 20 chars).
 * @property {string}                status      - Current status of the task.
 * @property {Date}                  createdAt   - Timestamp when the task was created.
 * @property {mongoose.Types.ObjectId} userId    - Reference to the owning User document.
 */

/**
 * Mongoose schema definition for a Task.
 */
const taskSchema = new mongoose.Schema(
  {
    /**
     * Short, human-readable title for the task.
     * Must be between 3 and 100 characters and is auto-trimmed.
     */
    title: {
      type: String,
      required: [true, 'Task title is required.'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters.'],
      maxlength: [100, 'Title cannot exceed 100 characters.'],
    },

    /**
     * Detailed description of what the task entails.
     * Minimum 20 characters to encourage meaningful descriptions.
     */
    description: {
      type: String,
      required: [true, 'Task description is required.'],
      minlength: [20, 'Description must be at least 20 characters.'],
    },

    /**
     * Current workflow status of the task.
     * Defaults to 'Pending' on creation.
     */
    status: {
      type: String,
      enum: {
        values: STATUS_ENUM,
        message: `Status must be one of: ${STATUS_ENUM.join(', ')}.`,
      },
      default: 'Pending',
    },

    /**
     * Timestamp when the task record was first created.
     */
    createdAt: {
      type: Date,
      default: Date.now,
    },

    /**
     * Reference to the User who owns this task.
     * Required — every task must belong to exactly one user.
     */
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Task must belong to a user.'],
    },
  },
  {
    versionKey: '__v',
  }
);

// ---------------------------------------------------------------------------
// Indexes
// ---------------------------------------------------------------------------

/**
 * Index on `userId` so that per-user task queries are efficient.
 * Compound index also includes `createdAt` to support sorted pagination
 * without a full collection scan.
 */
taskSchema.index({ userId: 1, createdAt: -1 });

// ---------------------------------------------------------------------------
// toJSON transform — strip internal fields from serialised output.
// ---------------------------------------------------------------------------

taskSchema.set('toJSON', {
  /**
   * Removes `__v` from any JSON representation of a Task document.
   *
   * @param {mongoose.Document} _doc - The raw Mongoose document (unused).
   * @param {Object}            ret  - The plain object that will be serialised.
   * @returns {Object} The sanitised plain object.
   */
  transform(_doc, ret) {
    delete ret.__v;
    return ret;
  },
});

/**
 * Mongoose model for the Task collection.
 * @type {mongoose.Model<TaskDocument>}
 */
const Task = mongoose.model('Task', taskSchema);

module.exports = Task;
