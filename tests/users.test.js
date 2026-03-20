/**
 * User Route Tests — Task 2
 * Tests all 4 CRUD routes: GET all, GET one, PUT, DELETE
 * JWT auth is mocked so we can test routes without a real token
 */

process.env.JWT_SECRET = 'test_secret_key';
process.env.NODE_ENV = 'test';

const request = require('supertest');
const jwt = require('jsonwebtoken');
const app = require('../src/app');

// ── Mock User model ──────────────────────────────────────
jest.mock('../src/models/User', () => {
  const MockUser = jest.fn();
  MockUser.find = jest.fn();
  MockUser.findById = jest.fn();
  MockUser.findByIdAndUpdate = jest.fn();
  MockUser.findByIdAndDelete = jest.fn();
  return MockUser;
});

const User = require('../src/models/User');

// Generate a real JWT for our test requests
const adminToken = jwt.sign(
  { id: 'admin123' },
  process.env.JWT_SECRET,
  { expiresIn: '1h' }
);
const userToken = jwt.sign(
  { id: 'user123' },
  process.env.JWT_SECRET,
  { expiresIn: '1h' }
);

const mockAdmin = { _id: 'admin123', name: 'Admin', email: 'admin@test.com', role: 'admin' };
const mockUser  = { _id: 'user123',  name: 'User',  email: 'user@test.com',  role: 'user' };

// Mock protect middleware to attach user from token
jest.mock('../src/middleware/auth', () => ({
  protect: (req, res, next) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ success: false, error: 'No token' });
    try {
      const decoded = require('jsonwebtoken').verify(token, 'test_secret_key');
      req.user = decoded.id === 'admin123'
        ? { _id: 'admin123', role: 'admin' }
        : { _id: 'user123',  role: 'user' };
      next();
    } catch {
      res.status(401).json({ success: false, error: 'Invalid token' });
    }
  },
  authorize: (...roles) => (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ success: false, error: 'Forbidden' });
    }
    next();
  },
}));

// ── GET /api/users ───────────────────────────────────────
describe('GET /api/users', () => {
  beforeEach(() => jest.clearAllMocks());

  it('should return all users for admin', async () => {
    User.find.mockReturnValue({ select: jest.fn().mockResolvedValue([mockAdmin, mockUser]) });

    const res = await request(app)
      .get('/api/users')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.count).toBe(2);
  });

  it('should return 403 for non-admin user', async () => {
    const res = await request(app)
      .get('/api/users')
      .set('Authorization', `Bearer ${userToken}`);

    expect(res.statusCode).toBe(403);
  });

  it('should return 401 with no token', async () => {
    const res = await request(app).get('/api/users');
    expect(res.statusCode).toBe(401);
  });
});

// ── GET /api/users/:id ───────────────────────────────────
describe('GET /api/users/:id', () => {
  beforeEach(() => jest.clearAllMocks());

  it('should return a user by ID', async () => {
    User.findById.mockResolvedValue(mockUser);

    const res = await request(app)
      .get('/api/users/user123')
      .set('Authorization', `Bearer ${userToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.data.email).toBe('user@test.com');
  });

  it('should return 404 if user not found', async () => {
    User.findById.mockResolvedValue(null);

    const res = await request(app)
      .get('/api/users/nonexistent')
      .set('Authorization', `Bearer ${userToken}`);

    expect(res.statusCode).toBe(404);
    expect(res.body.error).toMatch(/not found/i);
  });
});

// ── PUT /api/users/:id ───────────────────────────────────
describe('PUT /api/users/:id', () => {
  beforeEach(() => jest.clearAllMocks());

  it('should update a user and return updated data', async () => {
    const updated = { ...mockUser, name: 'Updated Name' };
    User.findByIdAndUpdate.mockResolvedValue(updated);

    const res = await request(app)
      .put('/api/users/user123')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ name: 'Updated Name' });

    expect(res.statusCode).toBe(200);
    expect(res.body.data.name).toBe('Updated Name');
  });

  it('should return 404 if user to update not found', async () => {
    User.findByIdAndUpdate.mockResolvedValue(null);

    const res = await request(app)
      .put('/api/users/nonexistent')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ name: 'Ghost' });

    expect(res.statusCode).toBe(404);
  });
});

// ── DELETE /api/users/:id ────────────────────────────────
describe('DELETE /api/users/:id', () => {
  beforeEach(() => jest.clearAllMocks());

  it('should delete a user (admin only)', async () => {
    User.findByIdAndDelete.mockResolvedValue(mockUser);

    const res = await request(app)
      .delete('/api/users/user123')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.message).toMatch(/deleted/i);
  });

  it('should return 403 if non-admin tries to delete', async () => {
    const res = await request(app)
      .delete('/api/users/user123')
      .set('Authorization', `Bearer ${userToken}`);

    expect(res.statusCode).toBe(403);
  });

  it('should return 404 if user to delete not found', async () => {
    User.findByIdAndDelete.mockResolvedValue(null);

    const res = await request(app)
      .delete('/api/users/nonexistent')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.statusCode).toBe(404);
  });
});
