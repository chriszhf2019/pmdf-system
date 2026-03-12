import { Router } from 'express';
import { getDashboardData } from '../controllers/dashboardController';
import { auth } from '../middleware/auth';

const router = Router();

router.get('/', auth, getDashboardData);

export default router;