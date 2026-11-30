import { AppError } from '../../src/utils/AppError';

describe('AppError', () => {
  it('is an Error with a status code and optional details', () => {
    const err = new AppError(422, 'Bad thing', [{ field: 'x' }]);

    expect(err).toBeInstanceOf(Error);
    expect(err.statusCode).toBe(422);
    expect(err.message).toBe('Bad thing');
    expect(err.details).toEqual([{ field: 'x' }]);
  });

  it.each([
    [AppError.badRequest('x'), 400],
    [AppError.unauthorized(), 401],
    [AppError.forbidden(), 403],
    [AppError.notFound(), 404],
    [AppError.conflict('x'), 409],
  ])('factory creates the right status code', (err, code) => {
    expect(err.statusCode).toBe(code);
  });
});
