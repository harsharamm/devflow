import { Router } from 'express';
import { z } from 'zod';
import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { validateId } from '../middleware/validateId.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import * as controller from '../controllers/projectController.js';

const router = Router();
const schema = z.object({
  name: z.string().trim().min(2).max(100), key: z.string().trim().regex(/^[A-Za-z][A-Za-z0-9]{1,7}$/),
  description: z.string().max(1000).optional(), status: z.enum(['planning', 'active', 'on-hold', 'completed']).optional(),
  deadline: z.union([z.string().datetime(), z.literal(''), z.null()]).optional()
});
router.use(protect);
router.route('/').get(asyncHandler(controller.listProjects)).post(validate(schema), asyncHandler(controller.createProject));
router.route('/:id').get(validateId(), asyncHandler(controller.getProject)).put(validateId(), validate(schema.partial()), asyncHandler(controller.updateProject)).delete(validateId(), asyncHandler(controller.deleteProject));
export default router;
