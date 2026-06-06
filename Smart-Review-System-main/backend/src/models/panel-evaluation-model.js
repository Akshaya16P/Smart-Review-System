import mongoose from 'mongoose';

const panelEvaluationSchema = new mongoose.Schema({
  team_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Team', required: true, index: true },
  panel_member_ids: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true }],
  stage: { type: Number, required: true, index: true },
  marks: {
    presentation: { type: Number, default: 0 },
    innovation: { type: Number, default: 0 },
    technical: { type: Number, default: 0 },
    qa: { type: Number, default: 0 }
  },
  total_marks: { type: Number, default: 0 },
  remarks: { type: String, trim: true },
  is_finalized: { type: Boolean, default: false, index: true },
  deleted_at: { type: Date, default: null }
}, { 
  timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
  collection: 'panel_evaluations'
});

export default mongoose.model('PanelEvaluation', panelEvaluationSchema);
