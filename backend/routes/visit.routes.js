import { Router } from 'express';
import { verifyToken } from '../middleware/auth.middleware.js';
import { authorize } from '../middleware/role.middleware.js';
import { createVisit, getVisitById } from '../controllers/visit.controller.js';

const router = Router();

router.use(verifyToken);

router.post('/', authorize('doctor'), createVisit);
router.get('/:id', getVisitById);

export default router;
