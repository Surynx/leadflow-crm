import { Router } from 'express';
import { getHealth } from '../controllers/health.controller.js';
import { ROUTES } from '../constants/routes.js';

const router = Router();

router.get(ROUTES.HEALTH.CHECK, getHealth);

export default router;
