import { Router } from 'express';
import { register, login, refreshToken, logout, me, requestPasswordReset, resetPassword } from '../controllers/authController';

const router = Router();

// POST /auth/register
router.post('/register', register);

// POST /auth/login
router.post('/login', login);

// POST /auth/refresh
router.post('/refresh', refreshToken);

// POST /auth/logout
router.post('/logout', logout);

// GET /auth/me
router.get('/me', me);

// POST /auth/password/reset/request
router.post('/password/reset/request', requestPasswordReset);

// POST /auth/password/reset
router.post('/password/reset', resetPassword);

export default router;
