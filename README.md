# 🚀 Vibe Coder API
**Vibe Coder Internship — Week 2**
> Theme: Make things actually work under the hood

A production-ready Node.js/Express REST API with JWT authentication, MongoDB, full CRUD for users, unit tests, and error handling middleware.

---

## 📁 Project Structure

```
src/
├── app.js                    # Express app setup
├── server.js                 # Entry point
├── controllers/
│   ├── authController.js     # Register, login, getMe
│   └── userController.js     # CRUD operations
├── middleware/
│   ├── auth.js               # JWT protect + authorize
│   └── errorHandler.js       # Global error handler
├── models/
│   ├── User.js               # User schema
│   └── SecurityIncident.js   # Security incident schema (Task 4)
└── routes/
    ├── authRoutes.js          # /api/auth/*
    └── userRoutes.js          # /api/users/*
tests/
├── auth.test.js              # Auth route tests
├── users.test.js             # User CRUD tests
└── errorHandler.test.js      # Error middleware edge cases
```

---

## ⚙️ Setup

```bash
# 1. Install dependencies
npm install

# 2. Create your .env file
cp .env.example .env
# Edit .env and set your MONGODB_URI and JWT_SECRET

# 3. Run in development
npm run dev

# 4. Run tests
npm test
```

---

## 🔐 API Endpoints

### Auth Routes (Public)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Login and get JWT token |
| GET | `/api/auth/me` | Get current user (protected) |

### User Routes (Protected — requires JWT)
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/users` | Admin only | Get all users |
| GET | `/api/users/:id` | Any user | Get user by ID |
| PUT | `/api/users/:id` | Any user | Update user |
| DELETE | `/api/users/:id` | Admin only | Delete user |

---

## 🔑 Authentication

All protected routes require a Bearer token in the Authorization header:

```
Authorization: Bearer <your_jwt_token>
```

**Register then login to get your token:**
```bash
# Register
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Jane","email":"jane@example.com","password":"password123"}'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"jane@example.com","password":"password123"}'
```

---

## 🧪 Tests

```bash
npm test
```

Tests cover:
- ✅ Register — success, duplicate email
- ✅ Login — success, wrong password, missing fields, user not found
- ✅ GET /users — admin access, forbidden for non-admin, no token
- ✅ GET /users/:id — found, not found
- ✅ PUT /users/:id — update success, not found
- ✅ DELETE /users/:id — admin success, forbidden, not found
- ✅ Error handler — CastError, ValidationError, duplicate key, JWT errors, 500

---

## 🛡️ Error Handling

The global error handler (`src/middleware/errorHandler.js`) handles:

| Error Type | Status | Description |
|------------|--------|-------------|
| `CastError` | 404 | Invalid MongoDB ObjectId |
| `ValidationError` | 400 | Mongoose schema validation failed |
| Duplicate key (`11000`) | 400 | Unique field already exists |
| `JsonWebTokenError` | 401 | Invalid or malformed JWT |
| `TokenExpiredError` | 401 | JWT has expired |
| Generic errors | 500 | Unexpected server errors |

---

## 🗄️ MongoDB Schemas

### User
- `name`, `email` (unique), `password` (hashed with bcrypt), `role` (user/admin), `isActive`

### SecurityIncident
- `title`, `description`, `severity` (low/medium/high/critical)
- `status` (open/investigating/contained/resolved/closed)
- `affectedSystems[]`, `reportedBy` (ref: User), `assignedTo` (ref: User)
- Auto-sets `resolvedAt` when status → resolved/closed

---

*Built for Vibe Coder Internship — Week 2*
