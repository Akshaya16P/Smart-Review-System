import mongoose from 'mongoose';

/**
 * Notification Log Model
 * Tracks system alerts and user messages.
 */
const notificationSchema = new mongoose.Schema({
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  message: { type: String, required: true, trim: true },
  type: { 
    type: String, 
    enum: ['info', 'warning', 'alert', 'success'], 
    default: 'info',
    index: true
  },
  is_read: { type: Boolean, default: false, index: true },
  link: { type: String },
  related_id: { type: mongoose.Schema.Types.ObjectId, index: true }
}, { 
  timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
  collection: 'notification_logs'
});

export default mongoose.model('Notification', notificationSchema);
