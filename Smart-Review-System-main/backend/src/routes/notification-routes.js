import express from 'express';
import { NotificationController } from '../controllers/notification-controller.js';
import { auth } from '../middleware/auth.js';

const router = express.Router();
const notificationController = new NotificationController();

/**
 * Notification Routes
 */
router.get('/', auth, notificationController.getNotifications);
router.post('/', auth, notificationController.createNotification); // Added for announcements
router.patch('/:id/read', auth, notificationController.markAsRead);
router.patch('/read-all', auth, notificationController.markAllAsRead);

export default router;
