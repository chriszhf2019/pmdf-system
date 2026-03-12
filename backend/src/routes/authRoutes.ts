import { Router } from 'express';
import { register, login, getProfile } from '../controllers/authController';
import { auth } from '../middleware/auth';
import { registerValidation, loginValidation } from '../middleware/validation';

const router = Router();

router.post('/register', registerValidation, register);
router.post('/login', loginValidation, login);
router.get('/profile', auth, getProfile);

export default router;