import { Types } from 'mongoose';
import request from 'supertest';
import { createApp } from '../../src/app';
import { User } from '../../src/models/user.model';
import { ensureAdmin, register, signToken } from '../../src/services/auth.service';
import { useTestDatabase } from '../setup/db';

useTestDatabase();

const app = createApp();
const unknownId = new Types.ObjectId().toString();

async function createUser(username: string) {
  const { user, token } = await register({ username, email: `${username}@test.com`, password: 'secret1' });
  return { id: user.id as string, auth: `Bearer ${token}` };
}

async function createAdmin() {
  const admin = await ensureAdmin();
  return { id: admin!.id as string, auth: `Bearer ${signToken({ id: admin!.id, role: 'admin' })}` };
}

describe('GET /api/users', () => {
  it('lets an admin see the users, newest first and without passwords', async () => {
    const admin = await createAdmin();
    await createUser('dana');
    const res = await request(app).get('/api/users').set('Authorization', admin.auth);

    expect(res.status).toBe(200);
    expect(res.body.data.map((user: { username: string }) => user.username)).toEqual(['dana', 'admin']);
    expect(res.body.data[0]).toHaveProperty('email', 'dana@test.com');
    expect(JSON.stringify(res.body)).not.toContain('password');
  });

  it('returns one page at a time', async () => {
    const admin = await createAdmin();
    await createUser('dana');
    await createUser('avi');
    const res = await request(app).get('/api/users?page=2&limit=2').set('Authorization', admin.auth);

    expect(res.body.data).toHaveLength(1);
    expect(res.body.pagination).toEqual({ page: 2, limit: 2, total: 3, totalPages: 2 });
  });

  it.each(['page=0', 'page=abc', 'page=1e20', 'limit=0', 'limit=1000'])('returns 400 for ?%s', async (query) => {
    const admin = await createAdmin();

    await request(app).get(`/api/users?${query}`).set('Authorization', admin.auth).expect(400);
  });

  it('is closed to everyone else', async () => {
    const dana = await createUser('dana');

    await request(app).get('/api/users').expect(401);
    await request(app).get('/api/users').set('Authorization', dana.auth).expect(403);
  });
});

describe('GET /api/users/:id', () => {
  it('shows a public profile without the email', async () => {
    const dana = await createUser('dana');
    const res = await request(app).get(`/api/users/${dana.id}`);

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ _id: dana.id, username: 'dana', createdAt: expect.any(String) });
  });

  it('returns 400 for a malformed id and 404 for an unknown one', async () => {
    await request(app).get('/api/users/abc').expect(400);
    await request(app).get(`/api/users/${unknownId}`).expect(404);
  });
});

describe('PATCH /api/users/:id/role', () => {
  const changeRole = (id: string, auth: string, role: unknown) =>
    request(app).patch(`/api/users/${id}/role`).set('Authorization', auth).send({ role });

  it('lets an admin promote a user, and it applies to the token the user already has', async () => {
    const admin = await createAdmin();
    const dana = await createUser('dana');
    const res = await changeRole(dana.id, admin.auth, 'admin');

    expect(res.status).toBe(200);
    expect(res.body.role).toBe('admin');
    await request(app).get('/api/users').set('Authorization', dana.auth).expect(200);
  });

  it('does not let a regular user promote anyone, including themselves', async () => {
    const dana = await createUser('dana');

    await changeRole(dana.id, dana.auth, 'admin').expect(403);
    expect((await User.findById(dana.id))!.role).toBe('user');
  });

  it('does not let an admin change their own role', async () => {
    const admin = await createAdmin();

    await changeRole(admin.id, admin.auth, 'user').expect(400);
    // the same id in capital letters is still the same user
    await changeRole(admin.id.toUpperCase(), admin.auth, 'user').expect(400);
  });

  it('returns 400 for an unknown role and 404 for an unknown user', async () => {
    const admin = await createAdmin();
    const dana = await createUser('dana');

    await changeRole(dana.id, admin.auth, 'superadmin').expect(400);
    await changeRole(dana.id, admin.auth, { $ne: 'user' }).expect(400);
    await changeRole(unknownId, admin.auth, 'admin').expect(404);
  });
});

describe('DELETE /api/users/:id', () => {
  it('lets a user delete their own account, and the token stops working', async () => {
    const dana = await createUser('dana');

    await request(app).delete(`/api/users/${dana.id}`).set('Authorization', dana.auth).expect(204);
    await request(app).get('/api/auth/me').set('Authorization', dana.auth).expect(401);
  });

  it('lets an admin delete any user', async () => {
    const admin = await createAdmin();
    const dana = await createUser('dana');

    await request(app).delete(`/api/users/${dana.id}`).set('Authorization', admin.auth).expect(204);
    await request(app).delete(`/api/users/${dana.id}`).set('Authorization', admin.auth).expect(404);
  });

  it('does not let a user delete someone else', async () => {
    const dana = await createUser('dana');
    const avi = await createUser('avi');

    await request(app).delete(`/api/users/${dana.id}`).expect(401);
    await request(app).delete(`/api/users/${dana.id}`).set('Authorization', avi.auth).expect(403);
    expect(await User.countDocuments()).toBe(2);
  });
});
