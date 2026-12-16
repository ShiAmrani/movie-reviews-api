import express from 'express';
import jwt from 'jsonwebtoken';
import { Types } from 'mongoose';
import request from 'supertest';
import { createApp } from '../../src/app';
import { authenticate, requireRole } from '../../src/middlewares/auth.middleware';
import { errorHandler } from '../../src/middlewares/error.middleware';
import { User } from '../../src/models/user.model';
import { register, signToken } from '../../src/services/auth.service';
import { useTestDatabase } from '../setup/db';

useTestDatabase();

const app = createApp();
const getMe = (authorization: string) => request(app).get('/api/auth/me').set('Authorization', authorization);
const registerDana = () => register({ username: 'dana', email: 'dana@test.com', password: 'secret1' });

describe('GET /api/auth/me', () => {
  it('returns the logged in user without the password', async () => {
    const { token } = await registerDana();
    const res = await getMe(`Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ username: 'dana', email: 'dana@test.com', role: 'user' });
    expect(res.body).not.toHaveProperty('password');
  });

  it('returns 401 without a token', async () => {
    await request(app).get('/api/auth/me').expect(401);
  });

  it.each(['Bearer', 'Bearer ', 'Basic abc', 'Bearer abc.def.ghi'])('returns 401 for the header "%s"', async (header) => {
    await getMe(header).expect(401);
  });

  it('returns 401 for a forged token', async () => {
    const { user } = await registerDana();
    const forged = jwt.sign({ sub: user.id, role: 'admin' }, 'guessed-secret');

    await getMe(`Bearer ${forged}`).expect(401);
  });

  it('returns 401 for a user that was deleted', async () => {
    const { user, token } = await registerDana();
    await User.deleteOne({ _id: user._id });

    await getMe(`Bearer ${token}`).expect(401);
  });

  it('returns 401 when the signed user id is malformed or unknown', async () => {
    await getMe(`Bearer ${signToken({ id: 'not-an-id', role: 'user' })}`).expect(401);
    await getMe(`Bearer ${signToken({ id: new Types.ObjectId().toString(), role: 'admin' })}`).expect(401);
  });
});

describe('authenticate + requireRole', () => {
  const adminOnlyApp = express();
  adminOnlyApp.get('/admin', authenticate, requireRole('admin'), (_req, res) => {
    res.json({ ok: true });
  });
  adminOnlyApp.use(errorHandler);
  const getAdminPage = (token: string) => request(adminOnlyApp).get('/admin').set('Authorization', `Bearer ${token}`);

  it('takes the role from the database, not from the token', async () => {
    const { user } = await registerDana();

    await getAdminPage(signToken({ id: user.id, role: 'admin' })).expect(403);
  });

  it('applies a role change to a token that already exists', async () => {
    const { user, token } = await registerDana();
    await getAdminPage(token).expect(403);

    await User.updateOne({ _id: user._id }, { role: 'admin' });

    await getAdminPage(token).expect(200);
  });
});
