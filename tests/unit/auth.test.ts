import jwt from 'jsonwebtoken';
import { config } from '../../src/config/env';
import { comparePassword, hashPassword, signToken, verifyToken } from '../../src/services/auth.service';
import { loginSchema, registerSchema } from '../../src/validators/auth.schemas';

const unauthorized = expect.objectContaining({ statusCode: 401 });

describe('JWT helpers', () => {
  it('verifies a token it signed', () => {
    expect(verifyToken(signToken({ id: 'abc', role: 'admin' }))).toEqual({ id: 'abc', role: 'admin' });
  });

  it('rejects a token signed with another secret', () => {
    const forged = jwt.sign({ sub: 'abc', role: 'admin' }, 'guessed-secret');
    expect(() => verifyToken(forged)).toThrow(unauthorized);
  });

  it('rejects an unsigned token (alg none)', () => {
    const unsigned = jwt.sign({ sub: 'abc', role: 'admin' }, '', { algorithm: 'none' });
    expect(() => verifyToken(unsigned)).toThrow(unauthorized);
  });

  it('accepts only HS256', () => {
    const otherAlgorithm = jwt.sign({ sub: 'abc', role: 'admin' }, config.jwtSecret, { algorithm: 'HS512' });
    expect(() => verifyToken(otherAlgorithm)).toThrow(unauthorized);
  });

  it('rejects an expired token', () => {
    const expired = jwt.sign({ sub: 'abc', role: 'user' }, config.jwtSecret, { expiresIn: -10 });
    expect(() => verifyToken(expired)).toThrow(unauthorized);
  });

  it('rejects garbage and tokens without a user id', () => {
    expect(() => verifyToken('garbage')).toThrow(unauthorized);
    expect(() => verifyToken(jwt.sign({ role: 'admin' }, config.jwtSecret))).toThrow(unauthorized);
  });
});

describe('password hashing', () => {
  it('stores a hash that matches only the original password', async () => {
    const hash = await hashPassword('secret1');

    expect(hash).not.toContain('secret1');
    expect(await comparePassword('secret1', hash)).toBe(true);
    expect(await comparePassword('secret2', hash)).toBe(false);
  });
});

describe('registerSchema', () => {
  const valid = { username: 'dana', email: 'dana@test.com', password: 'secret1' };

  it('trims and lowercases the email', () => {
    expect(registerSchema.parse({ ...valid, email: ' Dana@Test.COM ' }).email).toBe('dana@test.com');
  });

  it('drops unknown fields such as role', () => {
    expect(registerSchema.parse({ ...valid, role: 'admin' })).toEqual(valid);
  });

  it.each([
    ['short username', { username: 'ab' }],
    ['invalid email', { email: 'nope' }],
    ['short password', { password: '12345' }],
    ['password over 72 bytes', { password: 'a'.repeat(73) }],
    ['Hebrew password over 72 bytes', { password: 'א'.repeat(37) }],
  ])('rejects %s', (_name, change) => {
    expect(registerSchema.safeParse({ ...valid, ...change }).success).toBe(false);
  });

  it('accepts a password of exactly 72 bytes', () => {
    expect(registerSchema.safeParse({ ...valid, password: 'א'.repeat(36) }).success).toBe(true);
  });
});

describe('loginSchema', () => {
  it('accepts only strings (blocks NoSQL operators)', () => {
    expect(loginSchema.safeParse({ email: { $ne: null }, password: { $ne: null } }).success).toBe(false);
  });
});
