import { Router } from 'express';
import { ROUTES } from '../constants/routes.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { requireAdmin } from '../middlewares/role.middleware.js';
import {
  getWebsites,
  createWebsite,
  updateWebsite,
  deleteWebsite,
} from '../controllers/website.controller.js';

const router = Router();

router.get(ROUTES.WEBSITES.LIST, authenticate, getWebsites);
router.post(ROUTES.WEBSITES.CREATE, authenticate, requireAdmin, createWebsite);
router.patch(ROUTES.WEBSITES.BY_ID, authenticate, requireAdmin, updateWebsite);
router.delete(ROUTES.WEBSITES.BY_ID, authenticate, requireAdmin, deleteWebsite);

export default router;
