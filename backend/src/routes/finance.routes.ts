import { Router } from 'express';
import {
  authenticateToken,
  authorizeRoles,
} from '../middleware/auth.middleware';
import {
  acceptPayment,
  createInvoice,
  getAllInvoices,
  getInvoiceById,
  updateInvoice,
  deleteInvoice,
} from '../controllers/finance.controller';

const router = Router();

// Accept Payment
router.post(
  '/accept',
  authenticateToken,
  authorizeRoles(['ADMIN', 'ACCOUNTANT', 'RECEPTIONIST']),
  acceptPayment
);

// Invoice Routes
router.post(
  '/invoices',
  authenticateToken,
  authorizeRoles(['ADMIN', 'ACCOUNTANT']),
  createInvoice
);
router.get(
  '/invoices',
  authenticateToken,
  authorizeRoles(['ADMIN', 'ACCOUNTANT']),
  getAllInvoices
);
router.get(
  '/invoices/:id',
  authenticateToken,
  authorizeRoles(['ADMIN', 'ACCOUNTANT']),
  getInvoiceById
);
router.put(
  '/:id',
  authenticateToken,
  authorizeRoles(['ADMIN', 'ACCOUNTANT']),
  updateInvoice
);
router.delete(
  '/:id',
  authenticateToken,
  authorizeRoles(['ADMIN', 'ACCOUNTANT']),
  deleteInvoice
);

export default router;
