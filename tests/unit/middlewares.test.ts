import { Request, Response } from 'express';
import { z } from 'zod';
import { AppError } from '../../src/utils/AppError';
import { errorHandler } from '../../src/middlewares/error.middleware';
import { validate } from '../../src/middlewares/validate.middleware';

type MockResponse = Response & { statusCode: number; body: unknown };

function mockRes(): MockResponse {
  const res: any = { locals: {} };
  res.status = (code: number) => {
    res.statusCode = code;
    return res;
  };
  res.json = (body: unknown) => {
    res.body = body;
    return res;
  };
  return res as MockResponse;
}

describe('errorHandler', () => {
  it('formats AppError with its status code', () => {
    const res = mockRes();
    errorHandler(AppError.notFound('Movie not found'), {} as Request, res, jest.fn());

    expect(res.statusCode).toBe(404);
    expect(res.body).toEqual({ error: { message: 'Movie not found', details: undefined } });
  });

  it('maps MongoDB duplicate key errors to 409', () => {
    const res = mockRes();
    errorHandler({ code: 11000 }, {} as Request, res, jest.fn());

    expect(res.statusCode).toBe(409);
  });

  it('keeps client errors from express.json (e.g. 413)', () => {
    const res = mockRes();
    errorHandler({ status: 413, type: 'entity.too.large', message: 'request entity too large' }, {} as Request, res, jest.fn());

    expect(res.statusCode).toBe(413);
  });

  it('hides unknown errors behind a generic 500', () => {
    const res = mockRes();
    errorHandler(new Error('secret internals'), {} as Request, res, jest.fn());

    expect(res.statusCode).toBe(500);
    expect(JSON.stringify(res.body)).not.toContain('secret internals');
  });
});

describe('validate middleware', () => {
  const schema = z.object({ rating: z.number().int().min(1).max(10), text: z.string().default('') });

  it('replaces req.body with the parsed data and calls next', () => {
    const req = { body: { rating: 5 } } as Request;
    const next = jest.fn();

    validate(schema)(req, mockRes(), next);

    expect(req.body).toEqual({ rating: 5, text: '' });
    expect(next).toHaveBeenCalled();
  });

  it('stores parsed query params in res.locals.query', () => {
    const querySchema = z.object({ page: z.coerce.number().default(1) });
    const req = { query: { page: '3' } } as unknown as Request;
    const res = mockRes();

    validate(querySchema, 'query')(req, res, jest.fn());

    expect(res.locals.query).toEqual({ page: 3 });
  });

  it('throws 400 with the invalid fields', () => {
    const req = { body: { rating: 50 } } as Request;

    expect(() => validate(schema)(req, mockRes(), jest.fn())).toThrow(
      expect.objectContaining({
        statusCode: 400,
        details: [expect.objectContaining({ field: 'rating' })],
      }),
    );
  });

  it('treats a missing body as an empty object', () => {
    const req = {} as Request;

    expect(() => validate(schema)(req, mockRes(), jest.fn())).toThrow(expect.objectContaining({ statusCode: 400 }));
  });
});
