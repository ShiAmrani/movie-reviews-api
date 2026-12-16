// Small helpers that keep the documentation files short

export const ref = (name: string) => ({ $ref: `#/components/schemas/${name}` });

export const json = (description: string, schema: object) => ({
  description,
  content: { 'application/json': { schema } },
});

export const body = (schemaName: string) => ({
  required: true,
  content: { 'application/json': { schema: ref(schemaName) } },
});

export const errors = (...codes: number[]) =>
  Object.fromEntries(codes.map((code) => [code, { $ref: `#/components/responses/Error${code}` }]));

export const idParameter = (description: string) => ({
  name: 'id',
  in: 'path',
  required: true,
  description,
  schema: { type: 'string', example: '665f1c2e8b3e4a0012345678' },
});

export const queryParameter = (name: string, schema: object, description?: string) => ({
  name,
  in: 'query',
  description,
  schema,
});

/** Shows a lock next to the route: a JWT is required. */
export const loginRequired = [{ bearerAuth: [] }];
