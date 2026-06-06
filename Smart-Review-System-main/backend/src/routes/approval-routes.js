import express from 'express';
import { ApprovalController } from '../controllers/approval-controller.js';
import { auth, authorize } from '../middleware/auth.js';

const router = express.Router();
const approvalController = new ApprovalController();

router.get('/pending', auth, authorize('admin', 'guide'), approvalController.getPending);
router.patch('/:id/approve', auth, authorize('admin', 'guide'), approvalController.approve);

export default router;
