import { Router } from 'express';
import {
  authenticateToken,
  authorizeRoles,
} from '../middleware/auth.middleware';
import {
  callNextPatient,
  handleNoShow,
  broadcastAnnouncement,
} from '../controllers/calling.controller';

const router = Router();

// Call Patient
router.post(
  '/next',
  authenticateToken,
  authorizeRoles(['RECEPTIONIST']),
  callNextPatient
);

// Handle No-Show
router.post(
  '/no-show',
  authenticateToken,
  authorizeRoles(['RECEPTIONIST']),
  handleNoShow
);

// General Announcements
router.post(
  '/announcements',
  authenticateToken,
  authorizeRoles(['ADMIN', 'RECEPTIONIST']),
  broadcastAnnouncement
);

export default router;
