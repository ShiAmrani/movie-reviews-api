import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import * as authController from '../controllers/auth.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { validate } from '../middlewares/validate.middleware';
import { loginSchema, registerSchema } from '../validators/auth.schemas';

export function createAuthRouter(maxAttempts: number) {
  const router = Router();

  // slows down password guessing
  const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: maxAttempts,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: { message: 'Too many attempts, please try again later' } },
  });

  router.post('/register', limiter, validate(registerSchema), authController.register);
  router.post('/login', limiter, validate(loginSchema), authController.login);
  router.get('/me', authenticate, authController.me);

  return router;
}
