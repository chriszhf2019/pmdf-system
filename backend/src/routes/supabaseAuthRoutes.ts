import { Router } from 'express';
import { register, login, getProfile, logout } from '../controllers/supabaseAuthController';
import { auth } from '../middleware/supabaseAuth';

const router = Router();

router.post('/register', register);
router.post('/login', login);
router.get('/profile', auth, getProfile);
router.post('/logout', logout);

export default router;