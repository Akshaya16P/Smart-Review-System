import mongoose from 'mongoose';

/**
 * Review Record Model
 * Tracks individual academic evaluations and feedback.
 */
const reviewSchema = new mongoose.Schema({
  team_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Team', required: true, index: true },
  stage: { type: Number, required: true },
  marks: { type: Number, default: 0 },
  remarks: { type: String, trim: true },
  status: { 
    type: String, 
    enum: ['pending', 'approved', 'rejected'], 
    default: 'pending' 
  },
  review_type: { type: String, default: 'stage_review' },
  reviewer_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  is_published: { type: Boolean, default: false, index: true },
  review_date: { type: Date, default: Date.now },
  deleted_at: { type: Date, default: null }
}, { 
  timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
  collection: 'review_records'
});

export default mongoose.model('Review', reviewSchema);
