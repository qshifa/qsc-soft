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
  authorizeRoles(['Admin', 'Receptionist', 'Practitioner']),
  createTask
);
router.get(
  '/',
  authenticateToken,
  authorizeRoles(['Admin', 'Receptionist', 'Practitioner']),
  getAllTasks
);
router.get(
  '/:id',
  authenticateToken,
  authorizeRoles(['Admin', 'Receptionist', 'Practitioner']),
  getTaskById
);
router.put(
  '/:id',
  authenticateToken,
  authorizeRoles(['Admin', 'Receptionist', 'Practitioner']),
  updateTask
);
router.delete('/:id', authenticateToken, authorizeRoles(['Admin']), deleteTask);
router.put(
  '/reorder',
  authenticateToken,
  authorizeRoles(['Admin', 'Receptionist', 'Practitioner']),
  reorderTasks
); // For reordering tasks

export default router;
