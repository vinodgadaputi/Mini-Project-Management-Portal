// File: backend/controllers/taskController.js
// CRUD task controller with filtering, search, pagination, and stats.

'use strict';

const { validationResult, body } = require('express-validator');
const Task = require('../models/Task');

// ---------------------------------------------------------------------------
// Allowed status values (mirrors the schema enum).
// ---------------------------------------------------------------------------
const VALID_STATUSES = ['Pending', 'In Progress', 'Completed'];

// ---------------------------------------------------------------------------
// Validation rule sets
// ---------------------------------------------------------------------------

/**
 * express-validator rules for creating a new task.
 * @type {import('express-validator').ValidationChain[]}
 */
const createTaskValidators = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Title is required.')
    .isLength({ min: 3, max: 100 })
    .withMessage('Title must be between 3 and 100 characters.'),

  body('description')
    .notEmpty()
    .withMessage('Description is required.')
    .isLength({ min: 20 })
    .withMessage('Description must be at least 20 characters.'),

  body('status')
    .optional()
    .isIn(VALID_STATUSES)
    .withMessage(`Status must be one of: ${VALID_STATUSES.join(', ')}.`),
];

/**
 * express-validator rules for updating a task (status, title, description).
 * All fields are optional so both status-only and full-edit work.
 * @type {import('express-validator').ValidationChain[]}
 */
const updateTaskValidators = [
  body('status')
    .optional()
    .isIn(VALID_STATUSES)
    .withMessage(`Status must be one of: ${VALID_STATUSES.join(', ')}.`),

  body('title')
    .optional()
    .trim()
    .isLength({ min: 3, max: 100 })
    .withMessage('Title must be between 3 and 100 characters.'),

  body('description')
    .optional()
    .isLength({ min: 20 })
    .withMessage('Description must be at least 20 characters.'),
];

// ---------------------------------------------------------------------------
// Controllers
// ---------------------------------------------------------------------------

/**
 * @desc    Get all tasks for the authenticated user with filtering, search,
 *          sorting, pagination, and aggregate stats.
 * @route   GET /api/tasks
 * @access  Private
 *
 * Query params:
 *  - status  {string}  Filter by exact status value.
 *  - search  {string}  Case-insensitive regex search against title & description.
 *  - sort    {string}  'asc' or 'desc' — sort by createdAt (default: 'desc').
 *  - page    {number}  Current page number (default: 1).
 *  - limit   {number}  Items per page (default: 10).
 *
 * @async
 * @param {import('express').Request}      req  - Express request object.
 * @param {import('express').Response}     res  - Express response object.
 * @param {import('express').NextFunction} next - Express next function.
 * @returns {Promise<void>}
 */
async function getTasks(req, res, next) {
  try {
    const userId = req.user.id;

    // -----------------------------------------------------------------------
    // 1. Build the Mongoose query filter.
    // -----------------------------------------------------------------------
    const filter = { userId };

    // Optional status filter.
    if (req.query.status && VALID_STATUSES.includes(req.query.status)) {
      filter.status = req.query.status;
    }

    // Optional full-text search (case-insensitive regex across title + description).
    if (req.query.search && req.query.search.trim() !== '') {
      const regex = new RegExp(req.query.search.trim(), 'i');
      filter.$or = [{ title: regex }, { description: regex }];
    }

    // -----------------------------------------------------------------------
    // 2. Determine sort order.
    // -----------------------------------------------------------------------
    const sortOrder = req.query.sort === 'asc' ? 1 : -1;

    // -----------------------------------------------------------------------
    // 3. Pagination.
    // -----------------------------------------------------------------------
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 10));
    const skip = (page - 1) * limit;

    // -----------------------------------------------------------------------
    // 4. Run the query and a count in parallel for efficiency.
    // -----------------------------------------------------------------------
    const [tasks, total] = await Promise.all([
      Task.find(filter)
        .sort({ createdAt: sortOrder })
        .skip(skip)
        .limit(limit)
        .lean(),
      Task.countDocuments(filter),
    ]);

    // -----------------------------------------------------------------------
    // 5. Compute aggregate stats for the authenticated user (all tasks,
    //    ignoring any active search/status filter so the dashboard totals
    //    always reflect the real state).
    // -----------------------------------------------------------------------
    const statsAgg = await Task.aggregate([
      { $match: { userId: require('mongoose').Types.ObjectId.createFromHexString(userId) } },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
    ]);

    const stats = { total: 0, pending: 0, inProgress: 0, completed: 0 };
    statsAgg.forEach(({ _id, count }) => {
      stats.total += count;
      if (_id === 'Pending') stats.pending = count;
      else if (_id === 'In Progress') stats.inProgress = count;
      else if (_id === 'Completed') stats.completed = count;
    });

    // -----------------------------------------------------------------------
    // 6. Respond.
    // -----------------------------------------------------------------------
    return res.status(200).json({
      success: true,
      count: tasks.length,
      total,
      page,
      pages: Math.ceil(total / limit),
      stats,
      tasks,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * @desc    Get a single task by ID for the authenticated user.
 * @route   GET /api/tasks/:id
 * @access  Private
 */
async function getTaskById(req, res, next) {
  try {
    const { id } = req.params;
    const task = await Task.findById(id).lean();

    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found.' });
    }

    if (task.userId.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorised to view this task.' });
    }

    return res.status(200).json({ success: true, task });
  } catch (err) {
    next(err);
  }
}

/**
 * @desc    Create a new task for the authenticated user.
 * @route   POST /api/tasks
 * @access  Private
 *
 * @async
 * @param {import('express').Request}      req  - Express request (body: title, description, status?).
 * @param {import('express').Response}     res  - Express response.
 * @param {import('express').NextFunction} next - Express next function.
 * @returns {Promise<void>}
 */
async function createTask(req, res, next) {
  try {
    // 1. Validate input.
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({
        success: false,
        message: 'Validation failed.',
        errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
      });
    }

    const { title, description, status } = req.body;

    // 2. Create and persist the task.
    const task = await Task.create({
      title,
      description,
      status: status || 'Pending',
      userId: req.user.id,
    });

    return res.status(201).json({
      success: true,
      task,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * @desc    Update the status of a specific task.
 *          Only the task's owner may update it.
 * @route   PUT /api/tasks/:id
 * @access  Private
 *
 * @async
 * @param {import('express').Request}      req  - Express request (params: id; body: status).
 * @param {import('express').Response}     res  - Express response.
 * @param {import('express').NextFunction} next - Express next function.
 * @returns {Promise<void>}
 */
async function updateTask(req, res, next) {
  try {
    // 1. Validate input.
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({
        success: false,
        message: 'Validation failed.',
        errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
      });
    }

    const { id } = req.params;
    const { status, title, description } = req.body;

    // 2. Fetch the task.
    const task = await Task.findById(id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found.',
      });
    }

    // 3. Authorisation — only the owner may update.
    if (task.userId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorised to update this task.',
      });
    }

    // 4. Apply whichever fields were provided and save.
    if (status      !== undefined) task.status      = status;
    if (title       !== undefined) task.title       = title.trim();
    if (description !== undefined) task.description = description.trim();
    await task.save();

    return res.status(200).json({
      success: true,
      task,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * @desc    Delete a specific task.
 *          Only the task's owner may delete it.
 * @route   DELETE /api/tasks/:id
 * @access  Private
 *
 * @async
 * @param {import('express').Request}      req  - Express request (params: id).
 * @param {import('express').Response}     res  - Express response.
 * @param {import('express').NextFunction} next - Express next function.
 * @returns {Promise<void>}
 */
async function deleteTask(req, res, next) {
  try {
    const { id } = req.params;

    // 1. Fetch the task.
    const task = await Task.findById(id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found.',
      });
    }

    // 2. Authorisation — only the owner may delete.
    if (task.userId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorised to delete this task.',
      });
    }

    // 3. Remove the task from the database.
    await task.deleteOne();

    return res.status(200).json({
      success: true,
      message: 'Task deleted.',
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
  createTaskValidators,
  updateTaskValidators,
};
