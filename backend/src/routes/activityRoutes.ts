import { Router } from 'express';
import {
  createAnnualPlan,
  getAnnualPlans,
  createQuarterlyPlan,
  getQuarterlyPlans,
  createActivity,
  getActivities,
  getActivityById,
  updateActivity,
  assignChannelPartner,
  submitActivityApplication,
  approveActivity,
  startActivity,
  completeActivity,
} from '../controllers/activityController';
import { auth, authorize } from '../middleware/auth';
import { activityValidation, idValidation } from '../middleware/validation';

const router = Router();

router.post('/annual-plans', auth, authorize('MARKETING_MANAGER'), createAnnualPlan);
router.get('/annual-plans', auth, getAnnualPlans);
router.post('/quarterly-plans', auth, authorize('MARKETING_MANAGER', 'CHANNEL_MANAGER'), createQuarterlyPlan);
router.get('/quarterly-plans', auth, getQuarterlyPlans);
router.post('/activities', auth, activityValidation, createActivity);
router.get('/activities', auth, getActivities);
router.get('/activities/:id', auth, idValidation, getActivityById);
router.put('/activities/:id', auth, idValidation, updateActivity);
router.put('/activities/:id/assign', auth, authorize('MARKETING_MANAGER', 'CHANNEL_MANAGER'), idValidation, assignChannelPartner);
router.put('/activities/:id/apply', auth, authorize('CHANNEL_PARTNER'), idValidation, submitActivityApplication);
router.put('/activities/:id/approve', auth, authorize('MARKETING_MANAGER'), idValidation, approveActivity);
router.put('/activities/:id/start', auth, idValidation, startActivity);
router.put('/activities/:id/complete', auth, idValidation, completeActivity);

export default router;