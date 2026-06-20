// File: backend/config/db.js
// Mongoose connection with retry logic.
// Falls back to mongodb-memory-server when MONGO_URI is localhost and unavailable.

'use strict';

const mongoose = require('mongoose');

const MAX_RETRIES  = 3;
const BASE_DELAY   = 1000;

/** @type {import('mongodb-memory-server').MongoMemoryServer | null} */
let _memoryServer = null;

/**
 * Register Mongoose lifecycle event listeners (once).
 */
function registerConnectionEvents() {
  mongoose.connection.on('connected', () => {
    console.log(`[DB] ✅  Connected to: ${mongoose.connection.host}`);
  });
  mongoose.connection.on('error', (err) => {
    console.error(`[DB] ❌  Connection error: ${err.message}`);
  });
  mongoose.connection.on('disconnected', () => {
    console.warn('[DB] ⚠️   Disconnected from MongoDB.');
  });
  process.on('SIGINT', async () => {
    await mongoose.connection.close();
    if (_memoryServer) await _memoryServer.stop();
    console.log('[DB] 🔌  Connection closed (SIGINT).');
    process.exit(0);
  });
}

/**
 * Attempt a single connection to the given URI.
 * @param {string} uri
 */
async function tryConnect(uri) {
  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 4000,
    socketTimeoutMS: 30000,
  });
}

/**
 * Start an in-process MongoDB via mongodb-memory-server and connect to it.
 * @returns {Promise<void>}
 */
async function startMemoryDB() {
  console.log('[DB] 🧪  Starting in-memory MongoDB (no local MongoDB detected)...');
  const { MongoMemoryServer } = require('mongodb-memory-server');
  _memoryServer = await MongoMemoryServer.create();
  const uri = _memoryServer.getUri();
  console.log(`[DB] 📦  In-memory MongoDB URI: ${uri}`);
  // Expose the in-memory URI so tests can pick it up
  process.env.MONGO_URI = uri;
  await tryConnect(uri);
  console.log('[DB] ✅  In-memory MongoDB ready! Data resets on server restart.');
  console.log('[DB] 💡  For persistent data, install MongoDB locally or use Atlas.');
}

/**
 * Connect to MongoDB with exponential-backoff retry.
 * If the configured MONGO_URI fails AND it is a localhost address,
 * automatically falls back to an in-process mongodb-memory-server.
 *
 * @returns {Promise<void>}
 */
async function connectDB() {
  registerConnectionEvents();

  const configuredUri = process.env.MONGO_URI || '';
  const isLocalhost   = /localhost|127\.0\.0\.1/.test(configuredUri);

  // ── Attempt real connection with retries ─────────────────────────────────
  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      console.log(`[DB] 🔄  Connecting to MongoDB (attempt ${attempt}/${MAX_RETRIES})...`);
      await tryConnect(configuredUri);
      return; // Success — we're done
    } catch (err) {
      console.error(`[DB] ❌  Attempt ${attempt} failed: ${err.message}`);

      if (attempt < MAX_RETRIES) {
        const delay = BASE_DELAY * Math.pow(2, attempt - 1);
        console.log(`[DB] ⏳  Retrying in ${delay / 1000}s...`);
        await new Promise((r) => setTimeout(r, delay));
      }
    }
  }

  // ── All retries exhausted ─────────────────────────────────────────────────
  if (isLocalhost) {
    // Localhost + failed → try in-memory fallback
    try {
      await startMemoryDB();
      return;
    } catch (memErr) {
      console.error(`[DB] ❌  In-memory MongoDB failed too: ${memErr.message}`);
    }
  }

  console.error('[DB] 💥  Could not connect to any MongoDB instance. Exiting.');
  process.exit(1);
}

module.exports = connectDB;
