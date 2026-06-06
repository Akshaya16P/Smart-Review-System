import mongoose from 'mongoose';

/**
 * Document Model
 * Manages versioned academic documents and plagiarism scores.
 */
const documentSchema = new mongoose.Schema({
  team_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Team', required: true, index: true },
  name: { type: String, required: true, trim: true },
  type: { type: String, required: true, index: true }, // 'pdf', 'ppt', 'idea', 'desc'
  stage: { type: String, required: true, index: true },
  description: { type: String, trim: true },
  file_path: { type: String },
  file_name: { type: String },
  mime_type: { type: String },
  file_size: { type: Number },
  uploaded_by: { type: String, required: true },
  version: { type: Number, default: 1 },
  is_latest: { type: Boolean, default: true, index: true },
  similarity_score: { type: Number, default: 0 },
  deleted_at: { type: Date, default: null }
}, {
  timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
  collection: 'documents'
});

export default mongoose.model('Document', documentSchema);
