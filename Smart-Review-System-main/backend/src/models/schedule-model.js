import mongoose from 'mongoose';

const scheduleSchema = new mongoose.Schema({
  team_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Team', required: true, index: true },
  stage: { type: Number, required: true, index: true },
  scheduled_date: { type: Date, required: true, index: true },
  room: { type: String, required: true },
  guide_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
  panel_member_ids: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true }],
  deleted_at: { type: Date, default: null }
}, { 
  timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
  collection: 'review_schedules'
});

export default mongoose.model('Schedule', scheduleSchema);
