# 🚀 TaskFlow Pro — Mini Project Management Portal

> A full-stack, production-ready task management application built with Node.js, Express, MongoDB, and React 18. Featuring JWT authentication, real-time filtering, dark mode, pagination, and a beautiful modern UI.

---

## 📋 Table of Contents

- [Project Overview](#-project-overview)
- [Tech Stack](#-tech-stack)
- [Features](#-features)
- [Prerequisites](#-prerequisites)
- [Setup & Installation](#-setup--installation)
- [Environment Variables](#-environment-variables)
- [API Documentation](#-api-documentation)
- [Folder Structure](#-folder-structure)
- [Assumptions Made](#-assumptions-made)
- [Running Tests](#-running-tests)
- [Deployment Notes](#-deployment-notes)
- [License](#-license)

---

## 🎯 Project Overview

**TaskFlow Pro** is a complete, production-grade Mini Project Management Portal that allows authenticated users to create, manage, filter, sort, and track their personal tasks. The application follows a RESTful API architecture on the backend and a component-driven SPA architecture on the frontend.

### What It Does

| Feature | Description |
|---|---|
| 🔐 Authentication | Secure JWT-based register and login flows |
| 📋 Task CRUD | Create, read, update status, and delete tasks |
| 🔍 Smart Filtering | Filter by status, full-text search, and date sorting |
| 📊 Dashboard Stats | Live counts of Total / Pending / In Progress / Completed tasks |
| 📄 Pagination | Server-side pagination with configurable page size |
| 🌙 Dark Mode | System-aware dark/light mode toggle, persisted across sessions |
| 📱 Responsive | Mobile-first design that works on all screen sizes |

---

## 🛠 Tech Stack

### Backend

| Technology | Version | Purpose |
|---|---|---|
| **Node.js** | 18+ | JavaScript runtime |
| **Express.js** | ^4.18 | Web framework and routing |
| **MongoDB** | 6+ | NoSQL database |
| **Mongoose** | ^8.0 | ODM for MongoDB |
| **bcryptjs** | ^2.4 | Password hashing (salt rounds: 12) |
| **jsonwebtoken** | ^9.0 | JWT creation and verification |
| **express-validator** | ^7.0 | Input validation and sanitization |
| **cors** | ^2.8 | Cross-Origin Resource Sharing |
| **dotenv** | ^16.3 | Environment variable management |
| **Jest** | ^29.7 | Unit and integration testing |
| **Supertest** | ^6.3 | HTTP integration testing |
| **Nodemon** | ^3.0 | Dev auto-reload |

### Frontend

| Technology | Version | Purpose |
|---|---|---|
| **React** | ^18.2 | UI library |
| **Vite** | ^5.0 | Build tool and dev server |
| **React Router** | ^6.20 | Client-side routing |
| **Axios** | ^1.6 | HTTP client with interceptors |
| **Tailwind CSS** | ^3.3 | Utility-first CSS framework |
| **Context API** | Built-in | Global state management |
| **PostCSS** | ^8.4 | CSS transformation |

---

## ✨ Features

### Authentication
- Secure user registration with input validation
- JWT-based login with 7-day token expiry
- Protected routes (redirect to login if unauthenticated)
- Persistent sessions via localStorage

### Task Management
- Create tasks with title (3-100 chars) and description (min 20 chars)
- Status lifecycle: **Pending** to **In Progress** to **Completed**
- One-click "Mark Complete" action on task cards
- Delete with confirmation prompt

### Dashboard and Filtering
- Real-time search (400ms debounce) across title and description
- Status filter dropdown (All / Pending / In Progress / Completed)
- Date sort toggle (Newest First / Oldest First)
- Stats bar with live aggregated counts
- Server-side pagination (9 tasks/page on dashboard)

### UI/UX
- Dark mode toggle (Tailwind `class` strategy)
- Loading spinners during all API calls
- Inline form validation before submit
- Toast/banner error messages on API failures
- Empty state illustration with CTA
- Responsive grid: 1 col (mobile), 2 col (md), 3 col (xl)
- Glassmorphism Navbar with backdrop blur
- Password strength indicator on Register

---

## 📦 Prerequisites

Before you begin, ensure you have the following installed:

| Requirement | Version | Check |
|---|---|---|
| **Node.js** | 18.0.0+ | `node --version` |
| **npm** | 9.0.0+ | `npm --version` |
| **MongoDB** | 6.0+ | `mongod --version` |
| **Git** | Any | `git --version` |

> **MongoDB Setup**: Ensure MongoDB is running locally on port `27017`, or provide a MongoDB Atlas connection string in your `.env` file.

---

## 🚀 Setup & Installation

### 1. Clone the Repository

```bash
git clone <repo-url>
cd mini-project
```

### 2. Backend Setup

```bash
# Navigate to backend
cd backend

# Install dependencies
npm install

# Copy environment variables
cp .env.example .env
# Edit .env with your values (MONGO_URI and JWT_SECRET are required)

# Start development server (with hot reload)
npm run dev
```

> [!NOTE]
> **Zero-Configuration MongoDB Fallback**: If you do not have a local MongoDB instance running on your machine, the backend will automatically fall back to an in-process, in-memory MongoDB instance (`mongodb-memory-server`). This allows you to run and test the application immediately with zero setup!

The backend API will be available at: **http://localhost:5000**

### 3. Frontend Setup (New Terminal)

```bash
# Navigate to frontend
cd ../frontend

# Install dependencies
npm install

# Start Vite development server
npm run dev
```

The frontend app will be available at: **http://localhost:5173**

### 4. Quick Start (Both Together)

```bash
# From project root — if you have concurrently installed globally
npm install -g concurrently
concurrently "cd backend && npm run dev" "cd frontend && npm run dev"
```

---

## 🔐 Environment Variables

### Backend (`backend/.env`)

Copy `backend/.env.example` to `backend/.env` and fill in:

| Variable | Default | Required | Description |
|---|---|---|---|
| `PORT` | `5000` | No | Express server port |
| `MONGO_URI` | `mongodb://localhost:27017/taskmanager` | **Yes** | MongoDB connection string |
| `JWT_SECRET` | *(none)* | **Yes** | Secret key for signing JWTs — use a 32+ char random string |
| `JWT_EXPIRE` | `7d` | No | JWT token expiry duration (e.g., `7d`, `24h`, `60m`) |
| `NODE_ENV` | `development` | No | Set to `production` for prod deployments |

> **Security Note**: Never commit your `.env` file to version control. The `.env.example` is safe to commit.

**Generating a secure JWT_SECRET:**

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

---

## 📡 API Documentation

**Base URL**: `http://localhost:5000/api`

**Authentication**: Protected routes require an `Authorization: Bearer <token>` header.

### Authentication Endpoints

| Method | Endpoint | Auth | Body | Description |
|---|---|---|---|---|
| `POST` | `/auth/register` | No | `name, email, password` | Register a new user account |
| `POST` | `/auth/login` | No | `email, password` | Login and receive JWT token |

### Task Endpoints

| Method | Endpoint | Auth | Body / Query | Description |
|---|---|---|---|---|
| `GET` | `/tasks` | Yes | `?status=&search=&sort=asc\|desc&page=&limit=` | Get tasks for logged-in user with filtering and pagination |
| `POST` | `/tasks` | Yes | `title, description, status?` | Create a new task |
| `PUT` | `/tasks/:id` | Yes | `{ status }` | Update task status (ownership verified) |
| `DELETE` | `/tasks/:id` | Yes | — | Delete a task (ownership verified) |

### Health Check

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/health` | No | Returns API status and timestamp |

### Request/Response Examples

**Register:**

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Alice Smith","email":"alice@example.com","password":"secret123"}'
```

Response `201`:

```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": { "id": "...", "name": "Alice Smith", "email": "alice@example.com", "createdAt": "..." }
}
```

**Create Task:**

```bash
curl -X POST http://localhost:5000/api/tasks \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"title":"Design DB Schema","description":"Design the full MongoDB schema for the task management application","status":"In Progress"}'
```

**Get Tasks with Filters:**

```bash
curl "http://localhost:5000/api/tasks?status=Pending&search=design&sort=desc&page=1&limit=10" \
  -H "Authorization: Bearer <token>"
```

Response `200`:

```json
{
  "success": true,
  "count": 3,
  "total": 3,
  "page": 1,
  "pages": 1,
  "stats": { "total": 10, "pending": 3, "inProgress": 5, "completed": 2 },
  "tasks": [...]
}
```

### Validation Rules

| Field | Rule |
|---|---|
| `name` | Required, 2-50 characters |
| `email` | Required, valid email format, unique |
| `password` | Required, minimum 6 characters |
| `title` | Required, 3-100 characters |
| `description` | Required, minimum 20 characters |
| `status` | Must be one of: `Pending`, `In Progress`, `Completed` |

### Error Response Format

All errors follow a consistent format:

```json
{
  "success": false,
  "message": "Human-readable error message",
  "stack": "..." 
}
```

| HTTP Code | Meaning |
|---|---|
| `400` | Bad Request (validation error, duplicate key) |
| `401` | Unauthorized (missing/invalid/expired JWT) |
| `403` | Forbidden (ownership mismatch) |
| `404` | Not Found |
| `422` | Unprocessable Entity (express-validator errors) |
| `500` | Internal Server Error |

---

## 📁 Folder Structure

```
mini-project/
├── README.md
│
├── backend/
│   ├── config/
│   │   └── db.js                      # MongoDB connection with retry logic
│   ├── controllers/
│   │   ├── authController.js          # Register and login logic
│   │   └── taskController.js          # Full CRUD for tasks
│   ├── middleware/
│   │   ├── authMiddleware.js          # JWT Bearer token verification
│   │   └── errorMiddleware.js         # Global error handler
│   ├── models/
│   │   ├── User.js                    # User Mongoose schema
│   │   └── Task.js                    # Task Mongoose schema
│   ├── routes/
│   │   ├── authRoutes.js              # /api/auth/* routes
│   │   └── taskRoutes.js              # /api/tasks/* routes (protected)
│   ├── tests/
│   │   ├── auth.test.js               # Jest tests for auth endpoints
│   │   └── task.test.js               # Jest tests for task CRUD
│   ├── .env                           # Local env vars (gitignored)
│   ├── .env.example                   # Template for env vars
│   ├── package.json                   # Backend dependencies and scripts
│   └── server.js                      # Express app entry point
│
└── frontend/
    ├── public/
    ├── src/
    │   ├── components/
    │   │   ├── EmptyState.jsx
    │   │   ├── FilterBar.jsx
    │   │   ├── Loader.jsx
    │   │   ├── Navbar.jsx
    │   │   ├── Pagination.jsx
    │   │   ├── ProtectedRoute.jsx
    │   │   ├── StatsBar.jsx
    │   │   ├── TaskCard.jsx
    │   │   └── TaskTable.jsx
    │   ├── context/
    │   │   ├── AuthContext.jsx
    │   │   └── ThemeContext.jsx
    │   ├── pages/
    │   │   ├── AddTaskPage.jsx
    │   │   ├── DashboardPage.jsx
    │   │   ├── LoginPage.jsx
    │   │   └── RegisterPage.jsx
    │   ├── services/
    │   │   └── api.js
    │   ├── App.jsx
    │   ├── index.css
    │   └── main.jsx
    ├── index.html
    ├── package.json
    ├── postcss.config.js
    ├── tailwind.config.js
    └── vite.config.js
```

---

## 💡 Assumptions Made

1. **Single-User Task Isolation**: Each user can only see, edit, and delete their own tasks. There is no shared project or team workspace concept in this version.

2. **Status-Only Updates**: The `PUT /api/tasks/:id` endpoint intentionally only allows updating the `status` field. Title and description are immutable after creation to reflect a realistic task lifecycle.

3. **Hard Delete**: Tasks are permanently deleted on `DELETE`. No soft-delete or archiving is implemented. A future version should add a `deletedAt` timestamp.

4. **Password Policy**: Passwords require a minimum of 6 characters. No complexity rules are enforced at the API level. The frontend provides a visual strength indicator as a UX aid only.

5. **JWT in localStorage**: Tokens are stored in `localStorage` for simplicity. For high-security production apps, `httpOnly` cookies should be used to mitigate XSS risks.

6. **Pagination Defaults**: The API defaults to `page=1` and `limit=10`. The frontend uses `limit=9` to create a clean 3-column grid layout.

7. **MongoDB Connection**: The application assumes a local MongoDB instance at `mongodb://localhost:27017/taskmanager` by default. Production deployments should use MongoDB Atlas.

8. **CORS Policy**: CORS is configured to allow all origins in development. In production, restrict to the specific frontend domain.

9. **No Email Verification**: User registration does not include email verification. Users can register and immediately use the application.

10. **Test Database Isolation**: Tests use the main `MONGO_URI` from environment. Collections are cleared between each test using `beforeEach` hooks to ensure complete isolation.

---

## 🧪 Running Tests

### Backend Tests (Jest + Supertest)

```bash
cd backend

# Install dependencies (if not already done)
npm install

# Run all tests
npm test

# Run with verbose output
npm test -- --verbose

# Run specific test file
npm test -- tests/auth.test.js
npm test -- tests/task.test.js

# Run with coverage report
npm test -- --coverage
```

**Test Coverage:**

| File | Test Cases |
|---|---|
| `auth.test.js` | Register (5 cases) + Login (4 cases) = **9 tests** |
| `task.test.js` | GET (5) + POST (4) + PUT (3) + DELETE (2) = **14 tests** |

Expected output:

```
PASS tests/auth.test.js
  POST /api/auth/register
    ✓ should register successfully with valid data
    ✓ should return 422 with missing name
    ✓ should return 422 with invalid email
    ✓ should return 422 with short password
    ✓ should return 400 for duplicate email
  POST /api/auth/login
    ✓ should login successfully
    ✓ should return 401 for wrong password
    ✓ should return 401 for non-existent email
    ✓ should return 422 for missing fields

Test Suites: 2 passed, 2 total
Tests:       23 passed, 23 total
```

---

## 🚢 Deployment Notes

### Backend (Railway, Render, or Heroku)

1. Set all environment variables in your platform dashboard
2. Set `NODE_ENV=production`
3. Use a MongoDB Atlas URI for `MONGO_URI`
4. Start command: `npm start`

### Frontend (Vercel or Netlify)

1. Set `VITE_API_URL=https://your-backend-domain.com/api` in platform env vars
2. Build command: `npm run build`
3. Publish directory: `dist`
4. Configure all routes to serve `index.html` for React Router (SPA routing)

---

## 📝 License

MIT License — feel free to use, modify, and distribute.

---

Built with Node.js, Express, MongoDB, React 18, and Tailwind CSS.

**TaskFlow Pro** — Manage your tasks, master your day.
