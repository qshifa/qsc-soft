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
router.get('/:key', authenticateToken, authorizeRoles(['Admin']), getSetting);
router.put(
  '/:key',
  authenticateToken,
  authorizeRoles(['Admin']),
  updateSetting
);

// Data List Management (e.g., Practitioner Instructions, Chief Complaints)
router.get(
  '/data-lists/:listName',
  authenticateToken,
  authorizeRoles(['Admin', 'Receptionist', 'Practitioner']),
  getDataList
);
router.post(
  '/data-lists/:listName/add',
  authenticateToken,
  authorizeRoles(['Admin']),
  addItemToList
);
router.delete(
  '/data-lists/:listName/:itemIndex',
  authenticateToken,
  authorizeRoles(['Admin']),
  deleteItemFromList
);

// Email/SMS Gateway Testing
router.post(
  '/notifications/test-email',
  authenticateToken,
  authorizeRoles(['Admin']),
  sendTestEmail
);
router.post(
  '/notifications/test-sms',
  authenticateToken,
  authorizeRoles(['Admin']),
  sendTestSms
);

// Educational Content
router.post(
  '/articles',
  authenticateToken,
  authorizeRoles(['Admin']),
  createArticle
);
router.get(
  '/articles',
  authenticateToken,
  authorizeRoles(['Admin', 'Patient', 'Practitioner']),
  getAllArticles
);
router.get(
  '/articles/:id',
  authenticateToken,
  authorizeRoles(['Admin', 'Patient', 'Practitioner']),
  getArticleById
);
router.put(
  '/articles/:id',
  authenticateToken,
  authorizeRoles(['Admin']),
  updateArticle
);
router.delete(
  '/articles/:id',
  authenticateToken,
  authorizeRoles(['Admin']),
  deleteArticle
);

export default router;
