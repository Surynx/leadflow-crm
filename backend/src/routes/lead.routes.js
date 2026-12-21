import { Router } from 'express';
import { ROUTES } from '../constants/routes.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { requireAdmin } from '../middlewares/role.middleware.js';
import {
  getLeads,
  createLead,
  updateLead,
  updateLeadStatus,
  deleteLead,
} from '../controllers/lead.controller.js';

const router = Router();

router.get(ROUTES.LEADS.LIST, authenticate, getLeads);
router.post(ROUTES.LEADS.CREATE, authenticate, createLead);
router.patch(ROUTES.LEADS.BY_ID, authenticate, updateLead);
router.patch(ROUTES.LEADS.STATUS, authenticate, updateLeadStatus);
router.delete(ROUTES.LEADS.BY_ID, authenticate, requireAdmin, deleteLead);

export default router;
