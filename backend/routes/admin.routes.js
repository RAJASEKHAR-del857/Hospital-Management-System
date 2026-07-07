import { Router } from 'express';
import { verifyToken } from '../middleware/auth.middleware.js';
import { authorize } from '../middleware/role.middleware.js';
import { getStats } from '../controllers/admin.controller.js';

const router = Router();

router.use(verifyToken, authorize('admin'));

router.get('/stats', getStats);

export default router;
