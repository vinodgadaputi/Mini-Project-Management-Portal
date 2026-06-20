// File: backend/server.js
// Express application entry point for the Task Manager API.

'use strict';

// Load environment variables from .env BEFORE any other import so that
// process.env values are available to all modules (db.js, controllers, etc.).
require('dotenv').config();

const express = require('express');
const cors = require('cors');

const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const taskRoutes = require('./routes/taskRoutes');
const errorHandler = require('./middleware/errorMiddleware');

// ---------------------------------------------------------------------------
// Express application setup
// ---------------------------------------------------------------------------

const app = express();

// ---------------------------------------------------------------------------
// Global middleware
// ---------------------------------------------------------------------------

/**
 * CORS — allow all origins in development.
 * In production, replace with a whitelist: { origin: ['https://your-domain.com'] }
 */
app.use(
  cors({
    origin: process.env.NODE_ENV === 'production' ? false : '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

/** Parse incoming JSON bodies (limit 10 kb to prevent abuse). */
app.use(express.json({ limit: '10kb' }));

/** Parse URL-encoded bodies (HTML form submissions). */
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

// ---------------------------------------------------------------------------
// Health-check route — publicly accessible, useful for load balancers.
// ---------------------------------------------------------------------------

/**
 * @route   GET /api/health
 * @desc    Returns a simple status object to confirm the server is running.
 * @access  Public
 */
app.get('/api/health', (_req, res) => {
  res.status(200).json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
  });
});

// ---------------------------------------------------------------------------
// API routes
// ---------------------------------------------------------------------------

/** Authentication routes (register, login) — mounted at /api/auth. */
app.use('/api/auth', authRoutes);

/** Task CRUD routes (all protected) — mounted at /api/tasks. */
app.use('/api/tasks', taskRoutes);

// ---------------------------------------------------------------------------
// 404 handler — catches any request that did not match a known route.
// ---------------------------------------------------------------------------

app.use((_req, res) => {
  res.status(404).json({
    success: false,
    message: 'The requested endpoint does not exist.',
  });
});

// ---------------------------------------------------------------------------
// Global error handler — must be the LAST middleware registered.
// ---------------------------------------------------------------------------

app.use(errorHandler);

// ---------------------------------------------------------------------------
// Database connection + server start
// ---------------------------------------------------------------------------

const PORT = parseInt(process.env.PORT, 10) || 5000;

/**
 * Connects to MongoDB then starts the HTTP server.
 * Wrapped in an async IIFE so we can await connectDB().
 */
if (process.env.NODE_ENV !== 'test') {
  (async () => {
    await connectDB();

    const server = app.listen(PORT, () => {
      console.log(
        `[Server] 🚀  Task Manager API running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`
      );
    });

    // -------------------------------------------------------------------------
    // Graceful shutdown on SIGTERM (e.g. from Docker / Kubernetes / Heroku).
    // -------------------------------------------------------------------------
    process.on('SIGTERM', () => {
      console.log('[Server] 🛑  SIGTERM received — shutting down gracefully...');
      server.close(() => {
        console.log('[Server] ✅  HTTP server closed.');
        process.exit(0);
      });
    });
  })();
}

// Export the app for supertest (tests import `app` directly, not the running server).
module.exports = app;
