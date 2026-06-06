import Comment from '../models/comment-model.js';
import { BaseRepository } from './base-repository.js';

/**
 * Comment Repository
 */
export class CommentRepository extends BaseRepository {
  constructor() {
    super(Comment);
  }

  async findByTeam(teamId) {
    try {
      return await this.model.find({ team: teamId }).populate('user', 'name role').sort({ created_at: 1 });
    } catch (error) {
      throw error;
    }
  }
}
