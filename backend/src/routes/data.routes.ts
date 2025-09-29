import { Router } from 'express';
import { getAllData } from '../controllers/data.controller';
import { authenticateToken } from '../middleware/auth.middleware';

const router = Router();

router.get('/all', authenticateToken, getAllData);

export default router;
