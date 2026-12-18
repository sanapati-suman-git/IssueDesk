import { getSprintBurndown } from '../controllers/analyticsController.js';
import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../middleware/auth.js';
import { requireRole } from '../middleware/authorize.js';
import { validate } from '../middleware/validate.js';
import {
  createSprint,
  listSprints,
  getSprint,
  updateSprint,
  startSprint,
  completeSprint,
  cancelSprint,
  assignIssueToSprint,
  removeIssueFromSprint
} from '../controllers/sprintController.js';

const router = Router();

const createSchema = z.object({
  name: z.string().trim().min(1).max(100),
  goal: z.string().trim().max(2000).optional(),
  startDate: z.coerce.date(),
  endDate: z.coerce.date()
}).refine(value => value.endDate > value.startDate, {
  message: 'End date must be after start date.',
  path: ['endDate']
});

const updateSchema = z.object({
  name: z.string().trim().min(1).max(100).optional(),
  goal: z.string().trim().max(2000).optional(),
  startDate: z.coerce.date().optional(),
  endDate: z.coerce.date().optional()
}).refine(value => Object.keys(value).length > 0);

router.use(requireAuth);

router.get('/', listSprints);
router.get('/:id/burndown', getSprintBurndown);
router.get('/:id', getSprint);

router.post(
  '/',
  requireRole('admin'),
  validate(createSchema),
  createSprint
);

router.patch(
  '/:id',
  requireRole('admin'),
  validate(updateSchema),
  updateSprint
);

router.patch('/:id/start', requireRole('admin'), startSprint);
router.patch('/:id/complete', requireRole('admin'), completeSprint);
router.patch('/:id/cancel', requireRole('admin'), cancelSprint);

router.post('/:id/issues', requireRole('admin'), assignIssueToSprint);
router.delete('/:id/issues/:issueId', requireRole('admin'), removeIssueFromSprint);

export default router;


