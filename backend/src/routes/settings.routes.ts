import { Router } from 'express';
import {
  authenticateToken,
  authorizeRoles,
} from '../middleware/auth.middleware';
import {
  getSetting,
  updateSetting,
  getDataList,
  addItemToList,
  deleteItemFromList,
  sendTestEmail,
  sendTestSms,
  createArticle,
  getAllArticles,
  getArticleById,
  updateArticle,
  deleteArticle,
} from '../controllers/settings.controller';

const router = Router();

// General Settings (Key-Value Store)
router.get('/:key', authenticateToken, authorizeRoles(['ADMIN']), getSetting);
router.put(
  '/:key',
  authenticateToken,
  authorizeRoles(['ADMIN']),
  updateSetting
);

// Data List Management (e.g., Practitioner Instructions, Chief Complaints)
router.get(
  '/data-lists/:listName',
  authenticateToken,
  authorizeRoles(['ADMIN', 'RECEPTIONIST', 'PRACTITIONER']),
  getDataList
);
router.post(
  '/data-lists/:listName/add',
  authenticateToken,
  authorizeRoles(['ADMIN']),
  addItemToList
);
router.delete(
  '/data-lists/:listName/:itemIndex',
  authenticateToken,
  authorizeRoles(['ADMIN']),
  deleteItemFromList
);

// Email/SMS Gateway Testing
router.post(
  '/notifications/test-email',
  authenticateToken,
  authorizeRoles(['ADMIN']),
  sendTestEmail
);
router.post(
  '/notifications/test-sms',
  authenticateToken,
  authorizeRoles(['ADMIN']),
  sendTestSms
);

// Educational Content
router.post(
  '/articles',
  authenticateToken,
  authorizeRoles(['ADMIN']),
  createArticle
);
router.get(
  '/articles',
  authenticateToken,
  authorizeRoles(['ADMIN', 'PATIENT', 'PRACTITIONER']),
  getAllArticles
);
router.get(
  '/articles/:id',
  authenticateToken,
  authorizeRoles(['ADMIN', 'PATIENT', 'PRACTITIONER']),
  getArticleById
);
router.put(
  '/articles/:id',
  authenticateToken,
  authorizeRoles(['ADMIN']),
  updateArticle
);
router.delete(
  '/articles/:id',
  authenticateToken,
  authorizeRoles(['Admin']),
  deleteArticle
);

export default router;
