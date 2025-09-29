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
  authorizeRoles(['Admin', 'Practitioner']),
  getPractitionerProfile
);
router.put(
  '/:id',
  authenticateToken,
  authorizeRoles(['Admin', 'Practitioner']),
  updatePractitionerProfile
);

// Diagnosis & Prescription
router.put(
  '/appointments/:id/diagnosis',
  authenticateToken,
  authorizeRoles(['Practitioner']),
  saveDiagnosis
);
router.put(
  '/appointments/:id/prescription',
  authenticateToken,
  authorizeRoles(['Practitioner']),
  savePrescription
);

export default router;
