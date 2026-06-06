import mongoose from 'mongoose';
import Message from '../models/message-model.js';
import { BaseRepository } from './base-repository.js';

export class MessageRepository extends BaseRepository {
    constructor() {
        super(Message);
    }

    async findByTeam(teamId) {
        try {
            
            
            // Validate ObjectId to prevent 500 errors
            if (!mongoose.Types.ObjectId.isValid(teamId)) {
                return [];
            }

            return await this.model
                .find({ teamId: teamId, deleted_at: null })
                .populate('sender', 'name email role')
                .sort({ created_at: 1 });
        } catch (error) {
            throw error;
        }
    }

    async findRecentByTeam(teamId, limit = 50) {
        try {
            

            if (!mongoose.Types.ObjectId.isValid(teamId)) {
                return [];
            }

            return await this.model
                .find({ teamId: teamId, deleted_at: null })
                .populate('sender', 'name email role')
                .sort({ created_at: -1 })
                .limit(limit);
        } catch (error) {
            throw error;
        }
    }
}

