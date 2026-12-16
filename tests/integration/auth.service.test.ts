import { User } from '../../src/models/user.model';
import { ensureAdmin, login, register } from '../../src/services/auth.service';
import { useTestDatabase } from '../setup/db';

useTestDatabase();

const dana = { username: 'dana', email: 'dana@test.com', password: 'secret1' };
const admin = { username: 'admin', email: 'admin@test.com', password: 'admin123' };

describe('register', () => {
  it('saves a regular user with a hashed password', async () => {
    const { user, token } = await register(dana);
    const saved = await User.findById(user._id).select('+password');

    expect(token).toEqual(expect.any(String));
    expect(saved!.role).toBe('user');
    expect(saved!.password).not.toBe('secret1');
  });

  it('never includes the password when the user is sent as JSON', async () => {
    const { user } = await register(dana);

    expect(user.toJSON()).not.toHaveProperty('password');
  });

  it('rejects an email or username that is already taken', async () => {
    await register(dana);

    await expect(register({ ...dana, username: 'other' })).rejects.toMatchObject({ statusCode: 409 });
    await expect(register({ ...dana, email: 'other@test.com' })).rejects.toMatchObject({ statusCode: 409 });
  });

  it('creates only one user when two requests arrive together', async () => {
    const results = await Promise.allSettled([register(dana), register(dana)]);

    expect(results.filter((result) => result.status === 'fulfilled')).toHaveLength(1);
    expect(await User.countDocuments()).toBe(1);
  });
});

describe('login', () => {
  it('returns a token for the correct password', async () => {
    await register(dana);

    await expect(login(dana)).resolves.toHaveProperty('token');
  });

  it('gives the same error for a wrong password and an unknown email', async () => {
    await register(dana);
    const error = { statusCode: 401, message: 'Invalid email or password' };

    await expect(login({ ...dana, password: 'wrong' })).rejects.toMatchObject(error);
    await expect(login({ ...dana, email: 'nobody@test.com' })).rejects.toMatchObject(error);
  });
});

describe('ensureAdmin', () => {
  it('creates the admin once', async () => {
    const first = await ensureAdmin(admin);
    const second = await ensureAdmin(admin);

    expect(first!.role).toBe('admin');
    expect(second!.id).toBe(first!.id);
    await expect(login(admin)).resolves.toHaveProperty('token');
  });

  it('does nothing when no admin is configured', async () => {
    await expect(ensureAdmin({ username: 'admin', email: '', password: '' })).resolves.toBeNull();
    expect(await User.countDocuments()).toBe(0);
  });

  it('does not promote a regular user who already has the admin email', async () => {
    await register({ ...dana, email: admin.email });

    await expect(ensureAdmin(admin)).rejects.toThrow(/already used/);
    expect((await User.findOne({ email: admin.email }))!.role).toBe('user');
  });
});
