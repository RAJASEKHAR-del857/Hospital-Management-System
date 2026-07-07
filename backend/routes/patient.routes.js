import { Router } from 'express';
import { verifyToken } from '../middleware/auth.middleware.js';
import { authorize } from '../middleware/role.middleware.js';
import {
  getPatients,
  getPatientById,
  getPatientHistory,
  createPatient
} from '../controllers/patient.controller.js';

const router = Router();

router.use(verifyToken);

router.get('/', authorize('admin', 'doctor', 'receptionist'), getPatients);
router.post('/', authorize('receptionist'), createPatient);
router.get('/:id', authorize('admin', 'doctor', 'receptionist', 'patient'), getPatientById);
router.get('/:id/history', authorize('admin', 'doctor', 'receptionist', 'patient'), getPatientHistory);

export default router;
