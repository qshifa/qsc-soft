import { Router } from 'express';
import {
  authenticateToken,
  authorizeRoles,
} from '../middleware/auth.middleware';
import {
  createTask,
  getAllTasks,
  getTaskById,
  updateTask,
  deleteTask,
  reorderTasks,
} from '../controllers/task.controller';

const router = Router();

// Task Management
router.post(
  '/',
  authenticateToken,
  authorizeRoles(['ADMIN', 'RECEPTIONIST', 'PRACTITIONER']),
  createTask
);
router.get(
  '/',
  authenticateToken,
  authorizeRoles(['ADMIN', 'RECEPTIONIST', 'PRACTITIONER']),
  getAllTasks
);
router.get(
  '/:id',
  authenticateToken,
  authorizeRoles(['ADMIN', 'RECEPTIONIST', 'PRACTITIONER']),
  getTaskById
);
router.put(
  '/:id',
  authenticateToken,
  authorizeRoles(['ADMIN', 'RECEPTIONIST', 'PRACTITIONER']),
  updateTask
);
router.delete('/:id', authenticateToken, authorizeRoles(['ADMIN']), deleteTask);
router.put(
  '/reorder',
  authenticateToken,
  authorizeRoles(['ADMIN', 'RECEPTIONIST', 'PRACTITIONER']),
  reorderTasks
); // For reordering tasks

export default router;
