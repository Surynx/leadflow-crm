import { Router } from 'express';
import { ROUTES } from '../constants/routes.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { requireAdmin } from '../middlewares/role.middleware.js';
import {
  getLeads,
  exportLeadsCsv,
  getFollowUps,
  getLeadDetails,
  createLead,
  updateLead,
  updateLeadStatus,
  updateLeadFollowUp,
  addLeadNote,
  deleteLead,
} from '../controllers/lead.controller.js';
import { summarizeLead } from '../controllers/ai.controller.js';

const router = Router();

router.get(ROUTES.LEADS.LIST, authenticate, getLeads);
router.get(ROUTES.LEADS.FOLLOW_UPS_LIST, authenticate, getFollowUps);
router.get(ROUTES.LEADS.EXPORT, authenticate, exportLeadsCsv);
router.get(ROUTES.LEADS.BY_ID, authenticate, getLeadDetails);
router.post(ROUTES.LEADS.CREATE, authenticate, createLead);
router.patch(ROUTES.LEADS.BY_ID, authenticate, updateLead);
router.patch(ROUTES.LEADS.STATUS, authenticate, updateLeadStatus);
router.patch(ROUTES.LEADS.UPDATE_FOLLOW_UP, authenticate, updateLeadFollowUp);
router.post(ROUTES.LEADS.NOTES, authenticate, addLeadNote);
router.post(ROUTES.LEADS.SUMMARY, authenticate, summarizeLead);
router.delete(ROUTES.LEADS.BY_ID, authenticate, requireAdmin, deleteLead);

export default router;
