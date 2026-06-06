import mongoose from 'mongoose';

/**
 * Message Model
 * Standardized for real-time team communication.
 */
const messageSchema = new mongoose.Schema({
    teamId: { type: mongoose.Schema.Types.ObjectId, ref: 'Team', required: true, index: true },
    sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    text: { type: String, required: true, trim: true },
    channel: { type: String, enum: ['team', 'ai'], default: 'team', index: true },
    is_read: { type: Boolean, default: false, index: true },
    deleted_at: { type: Date, default: null }
}, {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
    collection: 'chat_messages'
});

messageSchema.index({ teamId: 1, created_at: -1 });

export default mongoose.model('Message', messageSchema);
