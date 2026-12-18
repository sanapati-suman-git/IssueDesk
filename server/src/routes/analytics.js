import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { getOverdueAnalytics } from '../controllers/analyticsController.js';

const router = Router();

router.use(requireAuth);

router.get('/overdue', getOverdueAnalytics);

export default router;
