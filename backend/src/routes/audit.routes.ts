import { Router } from 'express';
import { getAllAuditLogs } from '../controllers/audit.controller';
import { authenticateToken, authorizeRoles } from '../middleware/auth.middleware';

const router = Router();

router.get('/', authenticateToken, authorizeRoles(['ADMIN']), getAllAuditLogs);

export default router;
