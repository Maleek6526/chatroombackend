const request = require('supertest');
const app = require('../app');
const mongoose = require('mongoose');
const connectDB = require('../db');

beforeAll(async () => {
  await connectDB();
});

afterAll(async () => {
  await mongoose.connection.close();
});

describe('API Routes', () => {
  test('POST /api/users creates a user', async () => {
    const res = await request(app)
      .post('/api/users')
      .send({ username: 'testuser' });
    expect(res.statusCode).toBe(200);
    expect(res.body.username).toBe('testuser');
  });

  test('GET /api/messages returns messages', async () => {
    const res = await request(app).get('/api/messages');
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });
});