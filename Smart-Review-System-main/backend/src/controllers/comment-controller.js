import { CommentRepository } from '../repositories/comment-repository.js';
import { ApiResponse } from '../utils/responses/api-response.js';

const commentRepo = new CommentRepository();

export class CommentController {
  async getByTeam(req, res, next) {
    try {
      const { teamId } = req.query;
      const comments = await commentRepo.findByTeam(teamId);
      return ApiResponse.success(res, comments);
    } catch (error) {
      next(error);
    }
  }

  async create(req, res, next) {
    try {
      const commentData = { ...req.body, user: req.user.id };
      const comment = await commentRepo.create(commentData);
      return ApiResponse.success(res, comment, 201);
    } catch (error) {
      next(error);
    }
  }
}
