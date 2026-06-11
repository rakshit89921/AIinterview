import { Router } from 'express';
import * as authController from '../controllers/auth.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

// POST /api/auth/register  — standard endpoint name
router.post('/register', authController.signup);

// POST /api/auth/signup    — alias kept for frontend compatibility
router.post('/signup', authController.signup);

// POST /api/auth/login
router.post('/login', authController.login);

// GET  /api/auth/me        — protected: requires valid JWT
router.get('/me', authenticate, authController.getMe);

export default router;
