import mongoose from 'mongoose';

/**
 * Project Model
 * Handles the project content linked to a team.
 */
const projectSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, trim: true },
  problem_statement: { type: String, trim: true },
  proposed_solution: { type: String, trim: true },
  status: { 
    type: String, 
    enum: ['draft', 'submitted', 'under_review', 'approved'], 
    default: 'draft' 
  },
  team_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Team', required: true, index: true },
  deleted_at: { type: Date, default: null }
}, { 
  timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }
});

export default mongoose.model('Project', projectSchema);
