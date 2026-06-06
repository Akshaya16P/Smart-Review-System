import mongoose from 'mongoose';

const auditSchema = new mongoose.Schema({
  action: { 
      type: String, 
      required: true,
      index: true
  },
  userId: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: 'User',
      required: true,
      index: true
  },
  entityId: { 
      type: String,
      index: true
  },
  entityType: { 
      type: String,
      index: true
  },
  details: { 
      type: mongoose.Schema.Types.Mixed 
  },
  timestamp: { 
      type: Date, 
      default: Date.now,
      index: true
  }
});

export const Audit = mongoose.model('Audit', auditSchema);
