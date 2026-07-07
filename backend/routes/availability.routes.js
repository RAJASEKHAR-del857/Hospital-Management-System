import { Router } from 'express';
import { verifyToken } from '../middleware/auth.middleware.js';
import { authorize } from '../middleware/role.middleware.js';
import { deleteAvailability } from '../controllers/availability.controller.js';

const router = Router();

router.use(verifyToken);

router.delete('/:id', authorize('doctor'), deleteAvailability);

export default router;
