import mongoose from 'mongoose';

/**
 * Batch Cohort Model
 * Manages academic years and departments.
 */
const batchSchema = new mongoose.Schema(
  {
    year: { type: Number, required: true },
    department: { type: String, required: true, trim: true },
    is_active: { type: Boolean, default: true, index: true },
    student_count: { type: Number, default: 0 },
    team_count: { type: Number, default: 0 },
    deleted_at: { type: Date, default: null },
  },
  {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
    collection: 'batch_cohorts',
  }
);

// Unique constraint on year and department
batchSchema.index({ year: 1, department: 1 }, { unique: true });

export default mongoose.model('Batch', batchSchema);
