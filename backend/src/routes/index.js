import { Router } from 'express';
import healthRoutes from './health.routes.js';
import authRoutes from './auth.routes.js';
import { ROUTES } from '../constants/routes.js';

const router = Router();

router.use(ROUTES.HEALTH.BASE, healthRoutes);
router.use(ROUTES.AUTH.BASE, authRoutes);

export default router;
