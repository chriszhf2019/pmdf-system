import { Router } from 'express';
import { getDashboardData } from '../controllers/supabaseDashboardController';
import { auth, authorize } from '../middleware/supabaseAuth';

const router = Router();

router.get('/', auth, getDashboardData);

export default router;