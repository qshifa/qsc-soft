import { Router } from 'express';
import {
  getAllInventoryItems,
  createInventoryItem,
  updateInventoryItem,
  deleteInventoryItem,
} from '../controllers/inventory.controller';
import { authenticateToken, authorizeRoles } from '../middleware/auth.middleware';

const router = Router();

router.get('/', authenticateToken, authorizeRoles(['ADMIN', 'ACCOUNTANT']), getAllInventoryItems);
router.post('/', authenticateToken, authorizeRoles(['ADMIN', 'ACCOUNTANT']), createInventoryItem);
router.put('/:id', authenticateToken, authorizeRoles(['ADMIN', 'ACCOUNTANT']), updateInventoryItem);
router.delete('/:id', authenticateToken, authorizeRoles(['ADMIN', 'ACCOUNTANT']), deleteInventoryItem);

export default router;
