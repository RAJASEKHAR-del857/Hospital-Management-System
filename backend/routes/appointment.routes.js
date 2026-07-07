import { Router } from 'express';
import { verifyToken } from '../middleware/auth.middleware.js';
import { authorize } from '../middleware/role.middleware.js';
import {
  getAppointments,
  getAvailableSlots,
  createAppointment,
  updateAppointmentStatus
} from '../controllers/appointment.controller.js';

const router = Router();

router.use(verifyToken);

// NOTE: this must be registered before '/:id'-style routes to avoid shadowing
router.get('/available-slots', getAvailableSlots);

router.get('/', getAppointments);
router.post('/', authorize('receptionist', 'patient'), createAppointment);
router.patch('/:id/status', authorize('doctor', 'receptionist'), updateAppointmentStatus);

export default router;
