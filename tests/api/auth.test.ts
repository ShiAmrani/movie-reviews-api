import request from 'supertest';
import { createApp } from '../../src/app';
import { useTestDatabase } from '../setup/db';

useTestDatabase();

const app = createApp();
const dana = { username: 'dana', email: 'dana@test.com', password: 'secret1' };
const { username: _username, ...credentials } = dana;

describe('POST /api/auth/register', () => {
  it('creates a user and returns a token', async () => {
    const res = await request(app).post('/api/auth/register').send(dana);

    expect(res.status).toBe(201);
    expect(res.body.token).toEqual(expect.any(String));
    expect(res.body.user).toMatchObject({ username: 'dana', email: 'dana@test.com', role: 'user' });
    expect(res.body.user).not.toHaveProperty('password');
  });

  it('returns 400 with the invalid fields', async () => {
    const res = await request(app).post('/api/auth/register').send({ username: 'dana', email: 'nope' });

    expect(res.status).toBe(400);
    expect(res.body.error.details.map((d: { field: string }) => d.field)).toEqual(['email', 'password']);
  });

  it('returns 409 when the user already exists', async () => {
    await request(app).post('/api/auth/register').send(dana).expect(201);
    await request(app).post('/api/auth/register').send(dana).expect(409);
  });

  it('never creates an admin, even when role is sent or the admin email is used', async () => {
    const withRole = await request(app).post('/api/auth/register').send({ ...dana, role: 'admin' });
    const withAdminEmail = await request(app)
      .post('/api/auth/register')
      .send({ username: 'sneaky', email: process.env.ADMIN_EMAIL, password: 'secret1' });

    expect(withRole.body.user.role).toBe('user');
    expect(withAdminEmail.body.user.role).toBe('user');
  });
});

describe('POST /api/auth/login', () => {
  beforeEach(async () => {
    await request(app).post('/api/auth/register').send(dana).expect(201);
  });

  it('returns the user and a token', async () => {
    const res = await request(app).post('/api/auth/login').send(credentials);

    expect(res.status).toBe(200);
    expect(res.body.token).toEqual(expect.any(String));
    expect(res.body.user).not.toHaveProperty('password');
  });

  it('returns 401 for a wrong password', async () => {
    await request(app).post('/api/auth/login').send({ ...credentials, password: 'wrong' }).expect(401);
  });

  it('blocks NoSQL injection', async () => {
    await request(app).post('/api/auth/login').send({ email: { $ne: null }, password: { $ne: null } }).expect(400);
    await request(app).post('/api/auth/login').send({ ...credentials, password: { $gt: '' } }).expect(400);
  });
});

describe('rate limit', () => {
  it('returns 429 after too many attempts', async () => {
    const limitedApp = createApp({ authRateLimit: 2 });
    const attempt = () => request(limitedApp).post('/api/auth/login').send(credentials);

    await attempt().expect(401);
    await attempt().expect(401);
    const blocked = await attempt();

    expect(blocked.status).toBe(429);
    expect(blocked.body.error.message).toMatch(/too many/i);
  });
});
