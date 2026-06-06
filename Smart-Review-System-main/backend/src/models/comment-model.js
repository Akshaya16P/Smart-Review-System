import mongoose from 'mongoose';

const commentSchema = new mongoose.Schema({
  team_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Team', required: true, index: true },
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  message: { type: String, required: true, trim: true },
  type: { type: String, enum: ['general', 'system', 'ai'], default: 'general', index: true },
  deleted_at: { type: Date, default: null }
}, { 
  timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
  collection: 'communication_logs'
});

export default mongoose.model('Comment', commentSchema);
