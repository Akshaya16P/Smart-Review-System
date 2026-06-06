import { NotificationRepository } from '../repositories/notification-repository.js';

const notificationRepo = new NotificationRepository();

/**
 * Notification Service
 * Business logic layer for Notification management
 */
export class NotificationService {
  async getUserNotifications(userId) {
    try {
      return await notificationRepo.findByUser(userId);
    } catch (error) {
      throw error;
    }
  }

  async sendNotification(data) {
    try {
      const { user_id, message, type, channels = ['in-app'] } = data;
      
      let created = null;
      if (user_id === 'all') {
          // Future: Logic to send to all users
          created = { message: 'Broadcast initiated' };
      } else {
        created = await notificationRepo.create(data);
      }

      // Trigger multi-channel delivery
      if (channels.includes('email')) {
          await this.sendEmail('student@acet.edu', `Smart Review: ${type}`, message);
      }
      if (channels.includes('sms')) {
          await this.sendSMS('9100000000', message);
      }

      return created;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Send Email Notification (Infrastructure Placeholder)
   */
  async sendEmail(to, subject, text) {
    // Infrastructure integration point
    return true;
  }

  /**
   * Send SMS Notification (Infrastructure Placeholder)
   */
  async sendSMS(to, text) {
    // Infrastructure integration point
    return true;
  }

  async readNotification(id, userId) {
    try {
      const notification = await notificationRepo.markAsRead(id, userId);
      if (!notification) {
        const error = new Error('Notification not found');
        error.statusCode = 404;
        error.code = 'NOTIFICATION_NOT_FOUND';
        throw error;
      }
      return notification;
    } catch (error) {
      throw error;
    }
  }

  async readAllNotifications(userId) {
    try {
      return await notificationRepo.markAllAsRead(userId);
    } catch (error) {
      throw error;
    }
  }
}
