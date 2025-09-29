import { Router } from 'express';
import {
  getAllInventoryItems,
  createInventoryItem,
  updateInventoryItem,
  deleteInventoryItem,
} from '../controllers/inventory.controller';
import { authenticateToken, authorizeRoles } from '../middleware/auth.middleware';

const router = Router();

router.get('/', authenticateToken, authorizeRoles(['Admin', 'Accountant']), getAllInventoryItems);
router.post('/', authenticateToken, authorizeRoles(['Admin', 'Accountant']), createInventoryItem);
router.put('/:id', authenticateToken, authorizeRoles(['Admin', 'Accountant']), updateInventoryItem);
router.delete('/:id', authenticateToken, authorizeRoles(['Admin', 'Accountant']), deleteInventoryItem);

export default router;
