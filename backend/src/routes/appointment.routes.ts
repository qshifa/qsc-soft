import { Router } from 'express';
import {
  authenticateToken,
  authorizeRoles,
} from '../middleware/auth.middleware';
import {
  createAppointment,
  getAllAppointments,
  getAppointmentById,
  updateAppointment,
  deleteAppointment,
  getAvailableSlots,
  updateAppointmentStatus,
  endOfDayProcessing,
} from '../controllers/appointment.controller';

const router = Router();

// Routes requiring authentication and authorization
router.post(
  '/',
  authenticateToken,
  authorizeRoles(['ADMIN', 'RECEPTIONIST', 'PATIENT']),
  createAppointment
);
router.get(
  '/',
  authenticateToken,
  authorizeRoles(['ADMIN', 'RECEPTIONIST', 'PRACTITIONER', 'PATIENT']),
  getAllAppointments
);

// Specific appointment actions
router.get(
  '/slots',
  authenticateToken,
  authorizeRoles(['ADMIN', 'RECEPTIONIST', 'PATIENT']),
  getAvailableSlots
);

router.get(
  '/:id',
  authenticateToken,
  authorizeRoles(['ADMIN', 'RECEPTIONIST', 'PRACTITIONER', 'PATIENT']),
  getAppointmentById
);
router.put(
  '/:id',
  authenticateToken,
  authorizeRoles(['ADMIN', 'RECEPTIONIST', 'PRACTITIONER', 'PATIENT']),
  updateAppointment
);
router.delete(
  '/:id',
  authenticateToken,
  authorizeRoles(['ADMIN']),
  deleteAppointment
);


router.put(
  '/:id/status',
  authenticateToken,
  authorizeRoles(['ADMIN', 'RECEPTIONIST', 'PRACTITIONER']),
  updateAppointmentStatus
);
router.post(
  '/end-of-day',
  authenticateToken,
  authorizeRoles(['ADMIN']),
  endOfDayProcessing
);

export default router;
