import { Router } from 'express';
import { verifyToken } from '../middleware/auth.middleware.js';
import { authorize } from '../middleware/role.middleware.js';
import { getDepartments, createDepartment, deleteDepartment } from '../controllers/department.controller.js';

const router = Router();

router.use(verifyToken);

router.get('/', getDepartments);
router.post('/', authorize('admin'), createDepartment);
router.delete('/:id', authorize('admin'), deleteDepartment);

export default router;
