import { Router } from 'express';
import { verifyToken } from '../middleware/auth.middleware.js';
import { authorize } from '../middleware/role.middleware.js';
import { createInvoice, getInvoices, updateInvoiceStatus } from '../controllers/invoice.controller.js';

const router = Router();

router.use(verifyToken);

router.get('/', getInvoices);
router.post('/', authorize('receptionist'), createInvoice);
router.patch('/:id/status', authorize('receptionist'), updateInvoiceStatus);

export default router;
