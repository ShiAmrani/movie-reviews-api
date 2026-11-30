import request from 'supertest';
import { createApp } from '../../src/app';

describe('error responses', () => {
  const app = createApp();

  it('malformed JSON returns 400', async () => {
    const res = await request(app).post('/health').set('Content-Type', 'application/json').send('{"a": ');

    expect(res.status).toBe(400);
    expect(res.body.error.message).toBe('Malformed JSON body');
  });

  it('a body larger than 100kb returns 413', async () => {
    const res = await request(app).post('/health').send({ text: 'x'.repeat(200_000) });

    expect(res.status).toBe(413);
  });
});
