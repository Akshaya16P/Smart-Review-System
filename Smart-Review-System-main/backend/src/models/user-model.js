import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const { Schema, model, models } = mongoose;
const SALT_ROUNDS = 12;

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    role: {
      type: String,
      enum: ['SUPER_ADMIN', 'ADMIN', 'HOD', 'LEADER', 'GUIDE', 'MENTOR', 'TEAM_MEMBER', 'PANEL'],
      default: 'TEAM_MEMBER',
    },
    department_id: { type: Number, default: 1 },
    usn: { type: String, unique: true, sparse: true, trim: true },
    cgpa: { type: Number, default: 0 },
    branch: { type: String, trim: true },
    year: { type: Number },
    is_active: { type: Boolean, default: true },
  },
  {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
  }
);

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  try {
    this.password = await bcrypt.hash(this.password, SALT_ROUNDS);
    next();
  } catch (err) {
    next(err);
  }
});

userSchema.methods.comparePassword = function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

const User = models.User || model('User', userSchema);

export default User;
