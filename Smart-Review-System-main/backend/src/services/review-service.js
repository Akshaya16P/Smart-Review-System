import { ReviewRepository } from '../repositories/review-repository.js';
import { TeamRepository } from '../repositories/team-repository.js';

const reviewRepo = new ReviewRepository();
const teamRepo = new TeamRepository();

/**
 * Review Service
 * Business logic layer for Review management
 */
export class ReviewService {
  async getTeamReviews(teamId) {
    try {
      return await reviewRepo.findByTeam(teamId);
    } catch (error) {
      throw error;
    }
  }

  async submitReview(data) {
    try {
      const review = await reviewRepo.create(data);
      
      // Domain Rule: When a review is submitted, update the team's average marks
      const allReviews = await reviewRepo.findByTeam(data.team_id);
      const avg = allReviews.reduce((sum, r) => sum + r.marks, 0) / allReviews.length;
      
      await teamRepo.update(data.team_id, { avg_marks: Math.round(avg) });
      
      return review;
    } catch (error) {
      throw error;
    }
  }

  async publishReview(id) {
    try {
      const review = await reviewRepo.update(id, { is_published: true });
      if (!review) {
        const error = new Error('Review not found');
        error.statusCode = 404;
        error.code = 'REVIEW_NOT_FOUND';
        throw error;
      }
      return review;
    } catch (error) {
      throw error;
    }
  }
}
