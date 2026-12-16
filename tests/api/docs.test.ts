import request from 'supertest';
import { createApp } from '../../src/app';

const app = createApp();

describe('API documentation', () => {
  it('serves the Swagger page', async () => {
    const res = await request(app).get('/api-docs/');

    expect(res.status).toBe(200);
    expect(res.text).toContain('swagger-ui');
  });

  it.each([
    ['/health', 'get'],
    ['/api/auth/register', 'post'],
    ['/api/auth/login', 'post'],
    ['/api/auth/me', 'get'],
    ['/api/users', 'get'],
    ['/api/users/{id}', 'get'],
    ['/api/users/{id}', 'delete'],
    ['/api/users/{id}/role', 'patch'],
  ])('documents %s (%s)', async (path, method) => {
    const { body } = await request(app).get('/api-docs.json');

    expect(body.paths[path]).toHaveProperty(method);
  });

  it('has a definition for every $ref', async () => {
    const { body } = await request(app).get('/api-docs.json');
    const refs = [...JSON.stringify(body).matchAll(/"\$ref":"#\/components\/(\w+)\/(\w+)"/g)];

    expect(refs.length).toBeGreaterThan(0);
    for (const [, group, name] of refs) expect(body.components[group]).toHaveProperty(name);
  });

  it('marks the protected routes with a lock', async () => {
    const { body } = await request(app).get('/api-docs.json');

    expect(body.paths['/api/auth/me'].get.security).toEqual([{ bearerAuth: [] }]);
    expect(body.paths['/api/auth/login'].post.security).toBeUndefined();
  });
});
