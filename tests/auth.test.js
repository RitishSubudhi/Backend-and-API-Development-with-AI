/**
 * Auth Route Tests — Task 2
 * Tests for POST /api/auth/register and POST /api/auth/login
 * Uses supertest to make real HTTP requests against the app
 * Mocks mongoose so no real DB is needed
 */

process.env.JWT_SECRET = 'test_secret_key';
process.env.NODE_ENV = 'test';

const request = require('supertest');
const app = require('../src/app');

// ── Mock mongoose and User model ─────────────────────────
jest.mock('../src/models/User', () => {
  const mockUser = {
    _id: 'user123',
    name: 'Test User',
    email: 'test@example.com',
    role: 'user',
    matchPassword: jest.fn(),
  };
  const MockUser = jest.fn().mockImplementation(() => ({
    ...mockUser,
    save: jest.fn().mockResolvedValue(mockUser),
  }));
  MockUser.create = jest.fn();
  MockUser.findOne = jest.fn();
  MockUser.findById = jest.fn();
  return MockUser;
});

const User = require('../src/models/User');

describe('POST /api/auth/register', () => {
  beforeEach(() => jest.clearAllMocks());

  it('should register a new user and return a token', async () => {
    User.create.mockResolvedValue({
      _id: 'user123',
      name: 'Jane Doe',
      email: 'jane@example.com',
      role: 'user',
    });

    const res = await request(app).post('/api/auth/register').send({
      name: 'Jane Doe',
      email: 'jane@example.com',
      password: 'password123',
    });

    expect(res.statusCode).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.token).toBeDefined();
    expect(res.body.user.email).toBe('jane@example.com');
  });

  it('should return 400 if email already exists', async () => {
    const dupError = new Error('Duplicate');
    dupError.code = 11000;
    dupError.keyValue = { email: 'jane@example.com' };
    User.create.mockRejectedValue(dupError);

    const res = await request(app).post('/api/auth/register').send({
      name: 'Jane Doe',
      email: 'jane@example.com',
      password: 'password123',
    });

    expect(res.statusCode).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error).toMatch(/duplicate/i);
  });
});

describe('POST /api/auth/login', () => {
  beforeEach(() => jest.clearAllMocks());

  it('should login and return a token with valid credentials', async () => {
    const mockUser = {
      _id: 'user123',
      name: 'Jane Doe',
      email: 'jane@example.com',
      role: 'user',
      matchPassword: jest.fn().mockResolvedValue(true),
    };
    User.findOne.mockReturnValue({
      select: jest.fn().mockResolvedValue(mockUser),
    });

    const res = await request(app).post('/api/auth/login').send({
      email: 'jane@example.com',
      password: 'password123',
    });

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.token).toBeDefined();
  });

  it('should return 401 with wrong password', async () => {
    const mockUser = {
      matchPassword: jest.fn().mockResolvedValue(false),
    };
    User.findOne.mockReturnValue({
      select: jest.fn().mockResolvedValue(mockUser),
    });

    const res = await request(app).post('/api/auth/login').send({
      email: 'jane@example.com',
      password: 'wrongpassword',
    });

    expect(res.statusCode).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('should return 400 if email or password is missing', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'jane@example.com' }); // no password

    expect(res.statusCode).toBe(400);
    expect(res.body.error).toMatch(/password/i);
  });

  it('should return 401 if user does not exist', async () => {
    User.findOne.mockReturnValue({
      select: jest.fn().mockResolvedValue(null),
    });

    const res = await request(app).post('/api/auth/login').send({
      email: 'nobody@example.com',
      password: 'password123',
    });

    expect(res.statusCode).toBe(401);
  });
});
