import express from 'express';
import authRoutes from './auth-routes.js';
import teamRoutes from './team-routes.js';
import reviewRoutes from './review-routes.js';
import notificationRoutes from './notification-routes.js';
import documentRoutes from './document-routes.js';
import batchRoutes from './batch-routes.js';
import scheduleRoutes from './schedule-routes.js';
import approvalRoutes from './approval-routes.js';
import commentRoutes from './comment-routes.js';
import aiRoutes from './ai-routes.js';
import messageRoutes from './message-routes.js';
import activityRoutes from './activity-routes.js';
import dashboardRoutes from './dashboard-routes.js';
import userRoutes from './user-routes.js';
import studentRoutes from './student-routes.js';
import projectRoutes from './project-routes.js';
import auditRoutes from './audit-routes.js';
import { ReportController } from '../controllers/report-controller.js';

const router = express.Router();
const reportController = new ReportController();

/** 
 * Main API Router
 */
router.get('/health', (req, res) => res.json({ status: 'up', timestamp: new Date().toISOString() }));
router.use('/auth', authRoutes);
router.use('/audit', auditRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/teams', teamRoutes);
router.use('/projects', projectRoutes);
router.get('/reports/:projectId', reportController.getProjectReport);
router.use('/reviews', reviewRoutes);
router.use('/notifications', notificationRoutes);
router.use('/documents', documentRoutes);
router.use('/batches', batchRoutes);
router.use('/schedules', scheduleRoutes);
router.use('/approvals', approvalRoutes);
router.use('/comments', commentRoutes);
router.use('/ai', aiRoutes);
router.use('/messages', messageRoutes);
router.use('/activities', activityRoutes);
router.use('/users', userRoutes);
router.use('/students', studentRoutes);

export default router;

