import mongoose from 'mongoose';

const approvalSchema = new mongoose.Schema({
  team_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Team', required: true, index: true },
  stage: { type: Number, required: true, index: true },
  requested_by: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  approved_by: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
  status: { 
    type: String, 
    enum: ['Pending', 'Approved', 'Rejected'], 
    default: 'Pending',
    index: true
  },
  remarks: { type: String, trim: true },
  deleted_at: { type: Date, default: null }
}, { 
  timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
  collection: 'approval_workflow'
});

export default mongoose.model('Approval', approvalSchema);
