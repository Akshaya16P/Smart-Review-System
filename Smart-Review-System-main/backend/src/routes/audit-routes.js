import express from 'express';
import { AuditController } from '../controllers/audit-controller.js';
import { auth, authorize } from '../middleware/auth.js';

const router = express.Router();
const controller = new AuditController();

// Only Admins can view audit logs
router.get('/', auth, authorize('ADMIN', 'SUPER_ADMIN'), controller.getAuditLogs);

export default router;
