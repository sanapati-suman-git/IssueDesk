import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { requireRole } from '../middleware/authorize.js';
import { validate } from '../middleware/validate.js';
import {
  createIssue,
  listIssues,
  getIssue,
  updateIssue,
  deleteIssue
} from '../controllers/issueController.js';
import { z } from 'zod';
import { getIssueActivity } from '../controllers/activityController.js';
import { listIssueComments, createIssueComment } from "../controllers/commentController.js";

const router = Router();

const createSchema = z.object({
  title: z.string().trim().min(1).max(200),
  description: z.string().trim().max(10000).optional(),
  priority: z.enum(['Critical', 'High', 'Medium', 'Low']).optional(),
  dueDate: z.coerce.date().optional(),
  assigneeId: z.string().regex(/^[a-f\d]{24}$/i).optional()
});

const updateSchema = z.object({
  title: z.string().trim().min(1).max(200).optional(),
  description: z.string().trim().max(10000).optional(),
  priority: z.enum(['Critical', 'High', 'Medium', 'Low']).optional(),
  status: z.enum(['Open', 'In Progress', 'Review', 'Resolved', 'Closed']).optional(),
  dueDate: z.union([z.coerce.date(), z.null()]).optional(),
  assigneeId: z.union([z.string().regex(/^[a-f\d]{24}$/i), z.null()]).optional()
}).refine((value) => Object.keys(value).length > 0);

router.use(requireAuth);

router.get('/', listIssues);
router.get('/:id/activity', getIssueActivity);
router.get('/:id/comments', listIssueComments);
router.post('/:id/comments', validate(z.object({
  body: z.string().trim().min(1).max(5000)
})), createIssueComment);
router.post('/', validate(createSchema), createIssue);
router.get('/:id', getIssue);
router.patch('/:id', validate(updateSchema), updateIssue);
router.delete('/:id', requireRole('admin'), deleteIssue);

export default router;



