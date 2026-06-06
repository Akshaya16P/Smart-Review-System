import { NotificationService } from '../services/notification-service.js';
import { ApiResponse } from '../utils/responses/api-response.js';
import mongoose from 'mongoose';

const notificationService = new NotificationService();

/**
 * Notification Controller
 * Handles HTTP requests for Notification management
 */
export class NotificationController {
  async getNotifications(req, res, next) {
    try {
      if (mongoose.connection.readyState !== 1) {
        return ApiResponse.success(res, []);
      }

      const notifications = await notificationService.getUserNotifications(req.user.id);
      return ApiResponse.success(res, notifications);
    } catch (error) {
      return ApiResponse.success(res, []);
    }
  }

  async createNotification(req, res, next) {
    try {
      const { user_id, message, type, link } = req.body;
      // If user_id is 'all', we might need a broadcast logic in service
      const notification = await notificationService.sendNotification({
        user_id,
        message,
        type: type || 'info',
        link
      });
      return ApiResponse.success(res, notification, 201);
    } catch (error) {
      next(error);
    }
  }

  async markAsRead(req, res, next) {
    try {
      const { id } = req.params;
      const notification = await notificationService.readNotification(id, req.user.id);
      return ApiResponse.success(res, notification);
    } catch (error) {
      next(error);
    }
  }

  async markAllAsRead(req, res, next) {
    try {
      await notificationService.readAllNotifications(req.user.id);
      return ApiResponse.success(res, { message: 'All notifications marked as read' });
    } catch (error) {
      next(error);
    }
  }
}
