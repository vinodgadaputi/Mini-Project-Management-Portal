// File: backend/tests/auth.test.js
// Jest + Supertest integration tests for the authentication endpoints.

'use strict';

const request = require('supertest');
const mongoose = require('mongoose');

// Import the Express app WITHOUT starting the server.
// server.js calls connectDB() inside an IIFE which we need to bypass for tests.
// We therefore connect to the test DB here and use a separate app import pattern.
const app = require('../server');
const User = require('../models/User');
const Task = require('../models/Task');

const { MongoMemoryServer } = require('mongodb-memory-server');

let mongoServer;

/**
 * Connect to the test database before any tests run.
 */
beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  const testUri = mongoServer.getUri();
  await mongoose.connect(testUri);
});

/**
 * Disconnect from the database after all tests in this file complete.
 */
afterAll(async () => {
  await mongoose.disconnect();
  if (mongoServer) {
    await mongoServer.stop();
  }
});

/**
 * Wipe User and Task collections before each test so tests are fully isolated.
 */
beforeEach(async () => {
  await User.deleteMany({});
  await Task.deleteMany({});
});

// ---------------------------------------------------------------------------
// Helper data
// ---------------------------------------------------------------------------

/** A valid registration payload used across multiple tests. */
const validUser = {
  name: 'Alice Smith',
  email: 'alice@example.com',
  password: 'password123',
};

// ---------------------------------------------------------------------------
// Test suite: POST /api/auth/register
// ---------------------------------------------------------------------------

describe('POST /api/auth/register', () => {
  /**
   * Happy path — all required fields provided with valid values.
   * Expected: 201 response, success flag, JWT token, and safe user object.
   */
  it('should register successfully with valid data → 201 + token', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send(validUser)
      .expect(201);

    expect(res.body.success).toBe(true);
    expect(typeof res.body.token).toBe('string');
    expect(res.body.token.length).toBeGreaterThan(10);

    expect(res.body.user).toMatchObject({
      name: validUser.name,
      email: validUser.email,
    });

    // Password must NEVER be returned.
    expect(res.body.user.password).toBeUndefined();
  });

  /**
   * Validation failure — name field is missing entirely.
   * Expected: 422 with validation errors array containing a name error.
   */
  it('should return 422 with missing name', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ email: validUser.email, password: validUser.password })
      .expect(422);

    expect(res.body.success).toBe(false);
    expect(Array.isArray(res.body.errors)).toBe(true);

    const nameError = res.body.errors.find((e) => e.field === 'name');
    expect(nameError).toBeDefined();
  });

  /**
   * Validation failure — email is not a valid email address.
   * Expected: 422 with validation errors array containing an email error.
   */
  it('should return 422 with invalid email', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ ...validUser, email: 'not-an-email' })
      .expect(422);

    expect(res.body.success).toBe(false);
    const emailError = res.body.errors.find((e) => e.field === 'email');
    expect(emailError).toBeDefined();
  });

  /**
   * Validation failure — password is too short (< 6 characters).
   * Expected: 422 with validation errors array containing a password error.
   */
  it('should return 422 with short password', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ ...validUser, password: 'abc' })
      .expect(422);

    expect(res.body.success).toBe(false);
    const pwError = res.body.errors.find((e) => e.field === 'password');
    expect(pwError).toBeDefined();
  });

  /**
   * Business-rule conflict — registering with an email that is already taken.
   * Expected: 400 with a descriptive conflict message.
   */
  it('should return 400 for duplicate email', async () => {
    // Register once.
    await request(app).post('/api/auth/register').send(validUser).expect(201);

    // Attempt to register again with the same email.
    const res = await request(app)
      .post('/api/auth/register')
      .send(validUser)
      .expect(400);

    expect(res.body.success).toBe(false);
    expect(res.body.message).toMatch(/already exists/i);
  });
});

// ---------------------------------------------------------------------------
// Test suite: POST /api/auth/login
// ---------------------------------------------------------------------------

describe('POST /api/auth/login', () => {
  /** Pre-register a user so login tests have something to authenticate against. */
  beforeEach(async () => {
    await request(app).post('/api/auth/register').send(validUser);
  });

  /**
   * Happy path — correct credentials.
   * Expected: 200, token, and user object without password.
   */
  it('should login successfully → 200 + token', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: validUser.email, password: validUser.password })
      .expect(200);

    expect(res.body.success).toBe(true);
    expect(typeof res.body.token).toBe('string');
    expect(res.body.user.email).toBe(validUser.email);
    expect(res.body.user.password).toBeUndefined();
  });

  /**
   * Authentication failure — correct email but wrong password.
   * Expected: 401 with a generic error message (no user enumeration).
   */
  it('should return 401 for wrong password', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: validUser.email, password: 'wrongpassword' })
      .expect(401);

    expect(res.body.success).toBe(false);
    expect(res.body.message).toMatch(/invalid email or password/i);
  });

  /**
   * Authentication failure — email does not exist in the database.
   * Expected: 401 with the SAME generic message as wrong password (security).
   */
  it('should return 401 for non-existent email', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'nobody@nowhere.com', password: 'somepassword' })
      .expect(401);

    expect(res.body.success).toBe(false);
    expect(res.body.message).toMatch(/invalid email or password/i);
  });

  /**
   * Validation failure — both email and password are omitted.
   * Expected: 422 with errors for both fields.
   */
  it('should return 422 for missing fields', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({})
      .expect(422);

    expect(res.body.success).toBe(false);
    expect(Array.isArray(res.body.errors)).toBe(true);
    expect(res.body.errors.length).toBeGreaterThanOrEqual(2);
  });
});
