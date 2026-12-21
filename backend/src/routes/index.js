import { Router } from 'express';
import healthRoutes from './health.routes.js';
import { ROUTES } from '../constants/routes.js';

const router = Router();

router.use(ROUTES.HEALTH.BASE, healthRoutes);

export default router;
