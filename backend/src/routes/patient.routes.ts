import { Router } from 'express';
import {
  authenticateToken,
  authorizeRoles,
} from '../middleware/auth.middleware';
import {
  createPatient,
  getAllPatients,
  getPatientById,
  updatePatient,
  deletePatient,
  getFormStructures,
  updateFormStructures,
  uploadProfilePicture,
  getPatientProfileByUserId, // Added new controller
} from '../controllers/patient.controller';

const router = Router();

// Public route for patient registration (can be used by receptionists or patients themselves)
router.post('/', authenticateToken, authorizeRoles(['ADMIN', 'RECEPTIONIST', 'PATIENT']), createPatient);

// Route to get the logged-in patient's profile
router.get(
  '/me',
  authenticateToken,
  authorizeRoles(['PATIENT']),
  getPatientProfileByUserId
);

// Routes requiring authentication and authorization
router.get(
  '/',
  authenticateToken,
  authorizeRoles(['ADMIN', 'RECEPTIONIST', 'PRACTITIONER']),
  getAllPatients
);
router.get(
  '/:id',
  authenticateToken,
  authorizeRoles(['ADMIN', 'RECEPTIONIST', 'PRACTITIONER', 'PATIENT']),
  getPatientById
);
router.put(
  '/:id',
  authenticateToken,
  authorizeRoles(['ADMIN', 'RECEPTIONIST', 'PATIENT']),
  updatePatient
);
router.delete(
  '/:id',
  authenticateToken,
  authorizeRoles(['ADMIN']),
  deletePatient
);

// Custom Form Structures
router.get(
  '/settings/formStructures',
  authenticateToken,
  authorizeRoles(['ADMIN']),
  getFormStructures
);
router.put(
  '/settings/formStructures',
  authenticateToken,
  authorizeRoles(['ADMIN']),
  updateFormStructures
);

import upload from '../middleware/upload.middleware';

// Profile Picture Upload
router.post(
  '/:id/upload-picture',
  authenticateToken,
  authorizeRoles(['ADMIN', 'RECEPTIONIST', 'PATIENT']),
  upload.single('profilePicture'),
  uploadProfilePicture
);

export default router;
