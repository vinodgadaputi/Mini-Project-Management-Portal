// File: backend/tests/task.test.js
// Jest + Supertest integration tests for the task CRUD endpoints.

'use strict';

const request = require('supertest');
const mongoose = require('mongoose');

const app = require('../server');
const User = require('../models/User');
const Task = require('../models/Task');

const { MongoMemoryServer } = require('mongodb-memory-server');

let mongoServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  const testUri = mongoServer.getUri();
  await mongoose.connect(testUri);
});

afterAll(async () => {
  await mongoose.disconnect();
  if (mongoServer) {
    await mongoServer.stop();
  }
});

beforeEach(async () => {
  await User.deleteMany({});
  await Task.deleteMany({});
});

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Credentials used for the primary test user. */
const primaryUser = {
  name: 'Bob Jones',
  email: 'bob@example.com',
  password: 'password123',
};

/** Credentials used for a secondary user (ownership / 403 tests). */
const secondaryUser = {
  name: 'Carol White',
  email: 'carol@example.com',
  password: 'password456',
};

/**
 * Registers a user and logs them in, returning the JWT token.
 *
 * @async
 * @param {{ name: string, email: string, password: string }} [userData] -
 *   Optional user credentials. Defaults to primaryUser.
 * @returns {Promise<string>} The JWT token string.
 */
async function registerAndLogin(userData = primaryUser) {
  const res = await request(app)
    .post('/api/auth/register')
    .send(userData);

  return res.body.token;
}

/**
 * A valid task payload for creation tests.
 * @returns {{ title: string, description: string }}
 */
function validTaskPayload() {
  return {
    title: 'Implement login screen',
    description:
      'Build a responsive login screen with email and password fields, validation, and error handling.',
  };
}

// ---------------------------------------------------------------------------
// Test suite: GET /api/tasks
// ---------------------------------------------------------------------------

describe('GET /api/tasks', () => {
  /**
   * Happy path — new user with no tasks should get empty list and zeroed stats.
   */
  it('should return empty tasks for new user with stats', async () => {
    const token = await registerAndLogin();

    const res = await request(app)
      .get('/api/tasks')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    expect(res.body.success).toBe(true);
    expect(res.body.tasks).toHaveLength(0);
    expect(res.body.total).toBe(0);
    expect(res.body.stats).toMatchObject({
      total: 0,
      pending: 0,
      inProgress: 0,
      completed: 0,
    });
  });

  /**
   * Auth guard — request without a token must be rejected.
   */
  it('should require auth (401 without token)', async () => {
    const res = await request(app).get('/api/tasks').expect(401);
    expect(res.body.success).toBe(false);
  });

  /**
   * Status filter — only tasks with the requested status should be returned.
   */
  it('should filter by status', async () => {
    const token = await registerAndLogin();

    // Create one Pending and one Completed task.
    await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send(validTaskPayload());

    await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({ ...validTaskPayload(), title: 'Another task', status: 'Completed' });

    const res = await request(app)
      .get('/api/tasks?status=Completed')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    expect(res.body.tasks).toHaveLength(1);
    expect(res.body.tasks[0].status).toBe('Completed');
  });

  /**
   * Search — query ?search= should match tasks by title substring.
   */
  it('should search by title', async () => {
    const token = await registerAndLogin();

    await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send(validTaskPayload()); // title: 'Implement login screen'

    await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Fix navigation bug',
        description: 'Resolve the navigation menu bug that appears on mobile devices only.',
      });

    const res = await request(app)
      .get('/api/tasks?search=login')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    expect(res.body.tasks).toHaveLength(1);
    expect(res.body.tasks[0].title).toMatch(/login/i);
  });

  /**
   * Pagination — page and limit params should slice results correctly.
   */
  it('should paginate results', async () => {
    const token = await registerAndLogin();

    // Create 3 tasks.
    for (let i = 1; i <= 3; i++) {
      await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${token}`)
        .send({
          title: `Task number ${i} title here`,
          description: 'Detailed description that is at least twenty characters long.',
        });
    }

    // Request page 1 with limit 2.
    const res = await request(app)
      .get('/api/tasks?page=1&limit=2')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    expect(res.body.tasks).toHaveLength(2);
    expect(res.body.total).toBe(3);
    expect(res.body.pages).toBe(2);
    expect(res.body.page).toBe(1);
  });
});

// ---------------------------------------------------------------------------
// Test suite: POST /api/tasks
// ---------------------------------------------------------------------------

describe('POST /api/tasks', () => {
  /**
   * Happy path — valid payload should create task and return 201.
   */
  it('should create task with valid data → 201', async () => {
    const token = await registerAndLogin();

    const res = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send(validTaskPayload())
      .expect(201);

    expect(res.body.success).toBe(true);
    expect(res.body.task.title).toBe(validTaskPayload().title);
    expect(res.body.task.status).toBe('Pending');
    expect(res.body.task._id).toBeDefined();
  });

  /**
   * Auth guard — unauthenticated requests must be rejected with 401.
   */
  it('should require auth', async () => {
    const res = await request(app)
      .post('/api/tasks')
      .send(validTaskPayload())
      .expect(401);

    expect(res.body.success).toBe(false);
  });

  /**
   * Validation — title is required.
   */
  it('should validate title required', async () => {
    const token = await registerAndLogin();

    const res = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({ description: 'Some detailed description here.' })
      .expect(422);

    expect(res.body.success).toBe(false);
    const titleError = res.body.errors.find((e) => e.field === 'title');
    expect(titleError).toBeDefined();
  });

  /**
   * Validation — description must be at least 20 characters.
   */
  it('should validate description min 20 chars', async () => {
    const token = await registerAndLogin();

    const res = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Short desc task', description: 'Too short.' })
      .expect(422);

    expect(res.body.success).toBe(false);
    const descError = res.body.errors.find((e) => e.field === 'description');
    expect(descError).toBeDefined();
  });
});

// ---------------------------------------------------------------------------
// Test suite: PUT /api/tasks/:id
// ---------------------------------------------------------------------------

describe('PUT /api/tasks/:id', () => {
  /**
   * Happy path — task owner can update the status.
   */
  it('should update status of own task', async () => {
    const token = await registerAndLogin();

    // Create a task.
    const createRes = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send(validTaskPayload());

    const taskId = createRes.body.task._id;

    // Update its status.
    const res = await request(app)
      .put(`/api/tasks/${taskId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'In Progress' })
      .expect(200);

    expect(res.body.success).toBe(true);
    expect(res.body.task.status).toBe('In Progress');
  });

  /**
   * Ownership — a different user must get 403.
   */
  it('should return 403 when updating another user\'s task', async () => {
    const ownerToken = await registerAndLogin(primaryUser);
    const otherToken = await registerAndLogin(secondaryUser);

    // Owner creates a task.
    const createRes = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${ownerToken}`)
      .send(validTaskPayload());

    const taskId = createRes.body.task._id;

    // Other user tries to update it.
    const res = await request(app)
      .put(`/api/tasks/${taskId}`)
      .set('Authorization', `Bearer ${otherToken}`)
      .send({ status: 'Completed' })
      .expect(403);

    expect(res.body.success).toBe(false);
  });

  /**
   * Not found — a valid but non-existent ObjectId should return 404.
   */
  it('should return 404 for non-existent task', async () => {
    const token = await registerAndLogin();
    const fakeId = new mongoose.Types.ObjectId().toHexString();

    const res = await request(app)
      .put(`/api/tasks/${fakeId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'Completed' })
      .expect(404);

    expect(res.body.success).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// Test suite: DELETE /api/tasks/:id
// ---------------------------------------------------------------------------

describe('DELETE /api/tasks/:id', () => {
  /**
   * Happy path — owner can delete their own task.
   */
  it('should delete own task', async () => {
    const token = await registerAndLogin();

    const createRes = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send(validTaskPayload());

    const taskId = createRes.body.task._id;

    const res = await request(app)
      .delete(`/api/tasks/${taskId}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    expect(res.body.success).toBe(true);
    expect(res.body.message).toMatch(/deleted/i);

    // Verify the task no longer exists.
    const check = await Task.findById(taskId);
    expect(check).toBeNull();
  });

  /**
   * Ownership — a different user must get 403 and the task must still exist.
   */
  it('should return 403 when deleting another user\'s task', async () => {
    const ownerToken = await registerAndLogin(primaryUser);
    const otherToken = await registerAndLogin(secondaryUser);

    const createRes = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${ownerToken}`)
      .send(validTaskPayload());

    const taskId = createRes.body.task._id;

    const res = await request(app)
      .delete(`/api/tasks/${taskId}`)
      .set('Authorization', `Bearer ${otherToken}`)
      .expect(403);

    expect(res.body.success).toBe(false);

    // The task must still be present in the DB.
    const check = await Task.findById(taskId);
    expect(check).not.toBeNull();
  });
});
