import mongoose from 'mongoose';

/**
 * Team Profile Model
 * Handles academic project teams and their progress status.
 */
const teamSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    display_id: { type: String, unique: true, sparse: true },
    project_title: { type: String, required: true, trim: true, index: true },
    project_description: { type: String, trim: true },
    problem_statement: { type: String, trim: true },
    proposed_solution: { type: String, trim: true },
    guide_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
    members: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    batch_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Batch', required: true, index: true },
    stage: { type: Number, default: 1, min: 1, max: 8 },
    status: {
      type: String,
      enum: ['Pending', 'In Progress', 'Needs Revision', 'Completed', 'Archived', 'submitted', 'under_review'],
      default: 'Pending',
      index: true,
    },
    avg_marks: { type: Number, default: 0 },
    similarity_results: {
      max_score: { type: Number, default: 0 },
      matches: [
        {
          team_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Team' },
          project_title: String,
          score: Number,
        },
      ],
    },
    is_archived: { type: Boolean, default: false },
    deleted_at: { type: Date, default: null },
  },
  {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
    collection: 'team_profiles',
  }
);

// Optimization: Index for common filtering
teamSchema.index({ status: 1, stage: 1 });

export default mongoose.model('Team', teamSchema);
