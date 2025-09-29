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
  authorizeRoles(['Receptionist']),
  callNextPatient
);

// Handle No-Show
router.post(
  '/no-show',
  authenticateToken,
  authorizeRoles(['Receptionist']),
  handleNoShow
);

// General Announcements
router.post(
  '/announcements',
  authenticateToken,
  authorizeRoles(['Admin', 'Receptionist']),
  broadcastAnnouncement
);

export default router;
