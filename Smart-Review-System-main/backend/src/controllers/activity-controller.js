import Notification from '../models/notification-model.js';
import { ApiResponse } from '../utils/responses/api-response.js';
import mongoose from 'mongoose';

/**
 * Activity Controller
 * Aggregates notifications to provide a global activity feed.
 */
export class ActivityController {
  async getRecent(req, res, next) {
    try {
      if (mongoose.connection.readyState !== 1) {
        return ApiResponse.success(res, []);
      }

      // Fetch latest notifications across the system to serve as activity feed
      const activities = await Notification.find()
        .populate('user_id', 'name role')
        .sort({ created_at: -1 })
        .limit(10);

      // Map notifications to the format expected by ActivityFeed component
      const mapped = activities.map(n => ({
        _id: n._id,
        message: n.message,
        type: n.type === 'info' ? 'comment' : n.type, // Map 'info' to 'comment' icon for visual variety
        date: n.created_at,
        metadata: {
          user: n.user_id?.name || 'System'
        }
      }));

      return ApiResponse.success(res, mapped);
    } catch (error) {
      return ApiResponse.success(res, []);
    }
  }
}
