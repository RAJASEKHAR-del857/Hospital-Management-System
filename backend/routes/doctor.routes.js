import { Router } from 'express';
import { verifyToken } from '../middleware/auth.middleware.js';
import { authorize } from '../middleware/role.middleware.js';
import { getDoctors, getDoctorById, createDoctor, deleteDoctor } from '../controllers/doctor.controller.js';
import { getAvailability, addAvailability } from '../controllers/availability.controller.js';

const router = Router();

router.use(verifyToken);

router.get('/', getDoctors);
router.get('/:id', getDoctorById);
router.post('/', authorize('admin'), createDoctor);
router.delete('/:id', authorize('admin'), deleteDoctor);

// Nested availability routes: /api/doctors/:doctorId/availability
router.get('/:doctorId/availability', getAvailability);
router.post('/:doctorId/availability', authorize('doctor'), addAvailability);

export default router;
