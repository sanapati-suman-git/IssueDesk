import { Router } from 'express';
import { z } from 'zod';
import {
  register,
  login,
  logout,
  me
} from '../controllers/authController.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = Router();

const registerSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(254),
  password: z.string().min(8).max(72),
  workspaceName: z.string().trim().min(2).max(100)
});

const loginSchema = z.object({
  workspaceSlug: z.string().trim().min(2).max(80).toLowerCase(),
  email: z.string().trim().email().max(254),
  password: z.string().min(1).max(72)
});

router.post('/register', validate(registerSchema), register);
router.post('/login', validate(loginSchema), login);
router.post('/logout', requireAuth, logout);
router.get('/me', requireAuth, me);

export default router;
