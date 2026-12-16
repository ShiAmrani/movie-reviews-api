import { loadConfig } from '../../src/config/env';

describe('loadConfig', () => {
  it('uses defaults when variables are not set', () => {
    const config = loadConfig({});

    expect(config.port).toBe(3000);
    expect(config.mongoUri).toBe('mongodb://127.0.0.1:27017/movie-reviews');
  });

  it('reads PORT and MONGO_URI from the environment', () => {
    const config = loadConfig({ PORT: '4000', MONGO_URI: 'mongodb://db:27017/test' });

    expect(config.port).toBe(4000);
    expect(config.mongoUri).toBe('mongodb://db:27017/test');
  });

  it('falls back to the default port when PORT is not a number', () => {
    expect(loadConfig({ PORT: 'abc' }).port).toBe(3000);
  });

  it('reads the JWT settings and the admin account', () => {
    const config = loadConfig({
      JWT_SECRET: 'my-secret',
      JWT_EXPIRES_IN: '2h',
      ADMIN_USERNAME: 'boss',
      ADMIN_EMAIL: ' Boss@Test.com ',
      ADMIN_PASSWORD: 'secret1',
    });

    expect(config.jwtSecret).toBe('my-secret');
    expect(config.jwtExpiresIn).toBe('2h');
    expect(config.admin).toEqual({ username: 'boss', email: 'boss@test.com', password: 'secret1' });
  });

  it('generates a random JWT secret when none is set', () => {
    const first = loadConfig({}).jwtSecret;

    expect(first).toHaveLength(64);
    expect(loadConfig({}).jwtSecret).not.toBe(first);
  });
});
