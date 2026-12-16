import { body, errors, idParameter, json, loginRequired, queryParameter, ref } from './helpers';

export const userSchemas = {
  User: {
    type: 'object',
    properties: {
      _id: { type: 'string' },
      username: { type: 'string', example: 'dana' },
      email: { type: 'string', example: 'dana@example.com' },
      role: { type: 'string', enum: ['user', 'admin'] },
      createdAt: { type: 'string', format: 'date-time' },
      updatedAt: { type: 'string', format: 'date-time' },
    },
  },
  PublicProfile: {
    type: 'object',
    properties: {
      _id: { type: 'string' },
      username: { type: 'string', example: 'dana' },
      createdAt: { type: 'string', format: 'date-time' },
    },
  },
  UserList: {
    type: 'object',
    properties: { data: { type: 'array', items: ref('User') }, pagination: ref('Pagination') },
  },
  RoleInput: {
    type: 'object',
    required: ['role'],
    properties: { role: { type: 'string', enum: ['user', 'admin'] } },
  },
};

export const userPaths = {
  '/api/users': {
    get: {
      tags: ['Users'],
      summary: 'List users (admin only)',
      security: loginRequired,
      parameters: [
        queryParameter('page', { type: 'integer', minimum: 1, maximum: 1000, default: 1 }),
        queryParameter('limit', { type: 'integer', minimum: 1, maximum: 100, default: 20 }),
      ],
      responses: { 200: json('A page of users, newest first', ref('UserList')), ...errors(400, 401, 403) },
    },
  },
  '/api/users/{id}': {
    parameters: [idParameter('User id')],
    get: {
      tags: ['Users'],
      summary: 'Public profile, without the email',
      responses: { 200: json('The profile', ref('PublicProfile')), ...errors(400, 404) },
    },
    delete: {
      tags: ['Users'],
      summary: 'Delete an account (its owner or an admin)',
      security: loginRequired,
      responses: { 204: { description: 'Deleted' }, ...errors(400, 401, 403, 404) },
    },
  },
  '/api/users/{id}/role': {
    parameters: [idParameter('User id')],
    patch: {
      tags: ['Users'],
      summary: "Change a user's role (admin only, not their own)",
      security: loginRequired,
      requestBody: body('RoleInput'),
      responses: { 200: json('The updated user', ref('User')), ...errors(400, 401, 403, 404) },
    },
  },
};
