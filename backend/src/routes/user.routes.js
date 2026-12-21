import { Router } from 'express';
import { ROUTES } from '../constants/routes.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { requireAdmin } from '../middlewares/role.middleware.js';
import { getUsers, createUser, updateUser } from '../controllers/user.controller.js';

const router = Router();

router.use(authenticate, requireAdmin);

router.get(ROUTES.USERS.LIST, getUsers);
router.post(ROUTES.USERS.CREATE, createUser);
router.patch(ROUTES.USERS.BY_ID, updateUser);

export default router;
