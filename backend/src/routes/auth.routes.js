import { Router } from 'express';
import { ROUTES } from '../constants/routes.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { login, logout } from '../controllers/auth.controller.js';

const router = Router();

router.post(ROUTES.AUTH.LOGIN, login);
router.post(ROUTES.AUTH.LOGOUT, authenticate, logout);

export default router;
