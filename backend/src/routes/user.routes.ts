import { Router } from 'express';
import {
  createUser,
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
} from '../controllers/user.controller';
import * as authMiddleware from '../middleware/auth.middleware';

const authenticate = authMiddleware.authenticateToken;
const authorize = authMiddleware.authorizeRoles;

const router = Router();

// Note: Applying placeholder authorization middleware.
// You should adjust the roles based on your application's access control requirements.

// Get all users (e.g., only ADMIN can do this)
router.get('/', authenticate, authorize(['ADMIN']), getAllUsers);

// Get a single user by ID (e.g., ADMIN or the user themselves)
// More complex logic would be needed in the controller for self-access check.
router.get('/:id', authenticate, authorize(['ADMIN']), getUserById);

// Create a new user (e.g., only ADMIN can do this)
router.post('/', authenticate, authorize(['ADMIN']), createUser);

// Update a user (e.g., only ADMIN can do this)
router.put('/:id', authenticate, authorize(['ADMIN']), updateUser);

// Delete a user (e.g., only ADMIN can do this)
router.delete('/:id', authenticate, authorize(['ADMIN']), deleteUser);

export default router;
