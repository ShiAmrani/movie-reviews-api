import express from 'express';
import { config } from './config/env';
import { errorHandler, notFoundHandler } from './middlewares/error.middleware';
import { createAuthRouter } from './routes/auth.routes';
import userRoutes from './routes/user.routes';

export function createApp({ authRateLimit } = { authRateLimit: config.authRateLimit }) {
  const app = express();

  app.use(express.json({ limit: '100kb' }));

  app.get('/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  app.use('/api/auth', createAuthRouter(authRateLimit));
  app.use('/api/users', userRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
