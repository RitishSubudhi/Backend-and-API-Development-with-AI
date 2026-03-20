/**
 * Error Handler Middleware Tests — Task 5
 * Tests all edge cases the global error handler must handle
 */

process.env.JWT_SECRET = 'test_secret_key';
process.env.NODE_ENV = 'test';

const request = require('supertest');
const express = require('express');
const errorHandler = require('../src/middleware/errorHandler');

// Build a minimal test app that throws specific errors on demand
const makeApp = (errorFactory) => {
  const app = express();
  app.use(express.json());
  app.get('/test', (req, res, next) => next(errorFactory()));
  app.use(errorHandler);
  return app;
};

describe('Error Handler Middleware', () => {

  it('handles Mongoose CastError (bad ObjectId) → 404', async () => {
    const app = makeApp(() => {
      const err = new Error('Cast failed');
      err.name = 'CastError';
      err.value = 'bad-id';
      return err;
    });
    const res = await request(app).get('/test');
    expect(res.statusCode).toBe(404);
    expect(res.body.error).toMatch(/bad-id/);
  });

  it('handles Mongoose ValidationError → 400 with all messages', async () => {
    const app = makeApp(() => {
      const err = new Error('Validation failed');
      err.name = 'ValidationError';
      err.errors = {
        name: { message: 'Name is required' },
        email: { message: 'Invalid email' },
      };
      return err;
    });
    const res = await request(app).get('/test');
    expect(res.statusCode).toBe(400);
    expect(res.body.error).toContain('Name is required');
    expect(res.body.error).toContain('Invalid email');
  });

  it('handles Mongoose duplicate key error (code 11000) → 400', async () => {
    const app = makeApp(() => {
      const err = new Error('Duplicate key');
      err.code = 11000;
      err.keyValue = { email: 'test@test.com' };
      return err;
    });
    const res = await request(app).get('/test');
    expect(res.statusCode).toBe(400);
    expect(res.body.error).toMatch(/email/i);
  });

  it('handles JsonWebTokenError → 401', async () => {
    const app = makeApp(() => {
      const err = new Error('jwt malformed');
      err.name = 'JsonWebTokenError';
      return err;
    });
    const res = await request(app).get('/test');
    expect(res.statusCode).toBe(401);
    expect(res.body.error).toMatch(/invalid token/i);
  });

  it('handles TokenExpiredError → 401', async () => {
    const app = makeApp(() => {
      const err = new Error('jwt expired');
      err.name = 'TokenExpiredError';
      return err;
    });
    const res = await request(app).get('/test');
    expect(res.statusCode).toBe(401);
    expect(res.body.error).toMatch(/expired/i);
  });

  it('handles generic unknown error → 500', async () => {
    const app = makeApp(() => new Error('Something exploded'));
    const res = await request(app).get('/test');
    expect(res.statusCode).toBe(500);
    expect(res.body.success).toBe(false);
  });

  it('returns success: false on all errors', async () => {
    const app = makeApp(() => new Error('Any error'));
    const res = await request(app).get('/test');
    expect(res.body.success).toBe(false);
  });
});
