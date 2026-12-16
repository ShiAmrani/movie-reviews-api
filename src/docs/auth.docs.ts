import { body, errors, json, loginRequired, ref } from './helpers';

export const authSchemas = {
  RegisterInput: {
    type: 'object',
    required: ['username', 'email', 'password'],
    properties: {
      username: { type: 'string', minLength: 3, maxLength: 30, example: 'dana' },
      email: { type: 'string', format: 'email', example: 'dana@example.com' },
      password: { type: 'string', minLength: 6, maxLength: 72, example: 'secret123' },
    },
  },
  LoginInput: {
    type: 'object',
    required: ['email', 'password'],
    properties: {
      email: { type: 'string', format: 'email', example: 'dana@example.com' },
      password: { type: 'string', example: 'secret123' },
    },
  },
  AuthResponse: {
    type: 'object',
    properties: { user: ref('User'), token: { type: 'string' } },
  },
};

export const authPaths = {
  '/api/auth/register': {
    post: {
      tags: ['Auth'],
      summary: 'Register a new user',
      description: 'Always creates a regular user.',
      requestBody: body('RegisterInput'),
      responses: { 201: json('The user and a token', ref('AuthResponse')), ...errors(400, 409, 429) },
    },
  },
  '/api/auth/login': {
    post: {
      tags: ['Auth'],
      summary: 'Log in and get a token',
      requestBody: body('LoginInput'),
      responses: { 200: json('The user and a token', ref('AuthResponse')), ...errors(400, 401, 429) },
    },
  },
  '/api/auth/me': {
    get: {
      tags: ['Auth'],
      summary: 'The logged in user',
      security: loginRequired,
      responses: { 200: json('The logged in user', ref('User')), ...errors(401) },
    },
  },
};
