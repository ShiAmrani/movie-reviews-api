import { Router } from 'express';
import * as userController from '../controllers/user.controller';
import { authenticate, requireRole } from '../middlewares/auth.middleware';
import { validate } from '../middlewares/validate.middleware';
import { updateRoleSchema, userQuerySchema } from '../validators/user.schemas';

const router = Router();

router.get('/', authenticate, requireRole('admin'), validate(userQuerySchema, 'query'), userController.list);
router.get('/:id', userController.getProfile);
router.patch('/:id/role', authenticate, requireRole('admin'), validate(updateRoleSchema), userController.updateRole);
router.delete('/:id', authenticate, userController.remove);

export default router;
