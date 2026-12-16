import { authPaths, authSchemas } from './auth.docs';
import { json, ref } from './helpers';
import { userPaths, userSchemas } from './user.docs';

export const openApiDocument = {
  openapi: '3.0.3',
  info: {
    title: 'Movie Reviews API',
    version: '1.0.0',
    description:
      'Register or log in, copy the `token` from the response, click **Authorize** and paste it. ' +
      'Routes with a lock need it.',
  },
  tags: [{ name: 'Auth' }, { name: 'Users' }, { name: 'System' }],
  paths: {
    ...authPaths,
    ...userPaths,
    '/health': {
      get: {
        tags: ['System'],
        summary: 'Check that the server is running',
        responses: { 200: json('OK', { type: 'object', properties: { status: { type: 'string', example: 'ok' } } }) },
      },
    },
  },
  components: {
    securitySchemes: { bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' } },
    schemas: {
      ...authSchemas,
      ...userSchemas,
      Pagination: {
        type: 'object',
        properties: {
          page: { type: 'integer', example: 1 },
          limit: { type: 'integer', example: 20 },
          total: { type: 'integer', example: 1 },
          totalPages: { type: 'integer', example: 1 },
        },
      },
      Error: {
        type: 'object',
        properties: {
          error: {
            type: 'object',
            properties: {
              message: { type: 'string' },
              details: {
                type: 'array',
                description: 'The invalid fields, only for validation errors',
                items: { type: 'object', properties: { field: { type: 'string' }, message: { type: 'string' } } },
              },
            },
          },
        },
      },
    },
    responses: {
      Error400: json('Invalid input or id', ref('Error')),
      Error401: json('Not logged in, or wrong details', ref('Error')),
      Error403: json('Not allowed', ref('Error')),
      Error404: json('Not found', ref('Error')),
      Error409: json('Already exists', ref('Error')),
      Error429: json('Too many attempts', ref('Error')),
    },
  },
};
