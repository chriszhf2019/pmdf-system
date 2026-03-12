import { Router } from 'express';
import {
  createLead,
  getLeads,
  getLeadById,
  updateLead,
  deleteLead,
  createFollowUp,
  getFollowUps,
  getLeadAnalytics,
} from '../controllers/leadController';
import { auth } from '../middleware/auth';
import { leadValidation, followUpValidation, idValidation } from '../middleware/validation';

const router = Router();

router.post('/leads', auth, leadValidation, createLead);
router.get('/leads', auth, getLeads);
router.get('/leads/:id', auth, idValidation, getLeadById);
router.put('/leads/:id', auth, idValidation, updateLead);
router.delete('/leads/:id', auth, idValidation, deleteLead);
router.post('/follow-ups', auth, followUpValidation, createFollowUp);
router.get('/follow-ups', auth, getFollowUps);
router.get('/analytics', auth, getLeadAnalytics);

export default router;