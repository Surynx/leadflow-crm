import { Router } from 'express';
import healthRoutes from './health.routes.js';
import authRoutes from './auth.routes.js';
import websiteRoutes from './website.routes.js';
import leadRoutes from './lead.routes.js';
import userRoutes from './user.routes.js';
import dashboardRoutes from './dashboard.routes.js';
import { ROUTES } from '../constants/routes.js';

const router = Router();

router.use(ROUTES.HEALTH.BASE, healthRoutes);
router.use(ROUTES.AUTH.BASE, authRoutes);
router.use(ROUTES.WEBSITES.BASE, websiteRoutes);
router.use(ROUTES.LEADS.BASE, leadRoutes);
router.use(ROUTES.USERS.BASE, userRoutes);
router.use(ROUTES.DASHBOARD.BASE, dashboardRoutes);

export default router;
