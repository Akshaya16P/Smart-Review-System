import Notification from '../models/notification-model.js';

/**
 * Notification Repository
 * Data access layer for Notification entities
 */
export class NotificationRepository {
  async findByUser(userId) {
    try {
      return await Notification.find({ user_id: userId }).sort({ created_at: -1 }).limit(50);
    } catch (error) {
      throw error;
    }
  }

  async create(notificationData) {
    try {
      const notification = new Notification(notificationData);
      return await notification.save();
    } catch (error) {
      throw error;
    }
  }

  async markAsRead(id, userId) {
    try {
      return await Notification.findOneAndUpdate(
        { _id: id, user_id: userId },
        { is_read: true },
        { new: true }
      );
    } catch (error) {
      throw error;
    }
  }

  async markAllAsRead(userId) {
    try {
      return await Notification.updateMany(
        { user_id: userId, is_read: false },
        { is_read: true }
      );
    } catch (error) {
      throw error;
    }
  }
}
