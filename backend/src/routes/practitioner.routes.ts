import { Router } from 'express';
import {
  authenticateToken,
  authorizeRoles,
} from '../middleware/auth.middleware';
import {
  getPractitionerProfile,
  updatePractitionerProfile,
  saveDiagnosis,
  savePrescription,
} from '../controllers/practitioner.controller';

const router = Router();

// Practitioner Profile Management
router.get(
  '/:id',
  authenticateToken,
  authorizeRoles(['ADMIN', 'PRACTITIONER']),
  getPractitionerProfile
);
router.put(
  '/:id',
  authenticateToken,
  authorizeRoles(['ADMIN', 'PRACTITIONER']),
  updatePractitionerProfile
);

// Diagnosis & Prescription
router.put(
  '/appointments/:id/diagnosis',
  authenticateToken,
  authorizeRoles(['PRACTITIONER']),
  saveDiagnosis
);
router.put(
  '/appointments/:id/prescription',
  authenticateToken,
  authorizeRoles(['PRACTITIONER']),
  savePrescription
);

export default router;
