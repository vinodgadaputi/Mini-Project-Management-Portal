// File: backend/routes/taskRoutes.js
// Express router for task CRUD endpoints — all routes are protected by JWT auth.

'use strict';

const { Router } = require('express');
const { protect } = require('../middleware/authMiddleware');
const {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
  createTaskValidators,
  updateTaskValidators,
} = require('../controllers/taskController');

const router = Router();

// Apply the `protect` middleware to EVERY route in this router.
// Any request without a valid JWT is rejected before reaching the controllers.
router.use(protect);

/**
 * @route   GET /api/tasks
 * @desc    Retrieve all tasks for the authenticated user.
 *          Supports: ?status= ?search= ?sort= ?page= ?limit=
 * @access  Private
 */
router.get('/', getTasks);

/**
 * @route   GET /api/tasks/:id
 * @desc    Get a single task by ID (owner only).
 * @access  Private
 */
router.get('/:id', getTaskById);

/**
 * @route   POST /api/tasks
 * @desc    Create a new task for the authenticated user.
 * @access  Private
 *
 * Middleware chain:
 *  1. createTaskValidators — validates title, description, optional status.
 *  2. createTask           — persists the task and returns it.
 */
router.post('/', createTaskValidators, createTask);

/**
 * @route   PUT /api/tasks/:id
 * @desc    Update the status of a specific task (owner only).
 * @access  Private
 *
 * Middleware chain:
 *  1. updateTaskValidators — validates that status is a valid enum value.
 *  2. updateTask           — verifies ownership, applies update, returns task.
 */
router.put('/:id', updateTaskValidators, updateTask);

/**
 * @route   DELETE /api/tasks/:id
 * @desc    Permanently delete a specific task (owner only).
 * @access  Private
 */
router.delete('/:id', deleteTask);

module.exports = router;
