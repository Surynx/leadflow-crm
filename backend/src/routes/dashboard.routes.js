import { Router } from 'express';
import { ROUTES } from '../constants/routes.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { getDashboard } from '../controllers/dashboard.controller.js';

const router = Router();

router.get(ROUTES.DASHBOARD.SUMMARY, authenticate, getDashboard);

export default router;
