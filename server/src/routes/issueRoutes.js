import { Router } from 'express';
import { z } from 'zod';
import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { validateId } from '../middleware/validateId.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import * as controller from '../controllers/issueController.js';

const router = Router();
const schema = z.object({
  title: z.string().trim().min(2).max(180), description: z.string().max(3000).optional(),
  project: z.string().regex(/^[a-f\d]{24}$/i), assignee: z.union([z.string().regex(/^[a-f\d]{24}$/i), z.null()]).optional(),
  status: z.enum(['open', 'in-progress', 'resolved']).optional(), priority: z.enum(['critical', 'high', 'medium', 'low']).optional(),
  type: z.enum(['bug', 'feature', 'task', 'improvement']).optional()
});
router.use(protect);
router.route('/').get(asyncHandler(controller.listIssues)).post(validate(schema), asyncHandler(controller.createIssue));
router.route('/:id').put(validateId(), validate(schema.partial()), asyncHandler(controller.updateIssue)).delete(validateId(), asyncHandler(controller.deleteIssue));
export default router;
