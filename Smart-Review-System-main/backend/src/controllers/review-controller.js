import { ReviewService } from '../services/review-service.js';
import { ApiResponse } from '../utils/responses/api-response.js';
import { AuditService } from '../services/audit-service.js';

const reviewService = new ReviewService();

/**
 * Review Controller
 * Handles HTTP requests for Review management
 */
export class ReviewController {
  async getTeamReviews(req, res, next) {
    try {
      const { teamId } = req.query;
      if (!teamId) {
        return ApiResponse.error(res, 'teamId query parameter is required', 'MISSING_PARAM', 400);
      }
      const reviews = await reviewService.getTeamReviews(teamId);
      return ApiResponse.success(res, reviews);
    } catch (error) {
      next(error);
    }
  }

  async submitReview(req, res, next) {
    try {
      const { team_id, stage, marks, remarks } = req.body;
      const reviewData = { 
        team_id,
        stage: Number(stage),
        marks: Number(marks),
        remarks,
        reviewer_id: req.user.id,
        is_published: false
      };
      const review = await reviewService.submitReview(reviewData);
      await AuditService.logEvent({ action: 'REVIEW_SUBMIT', userId: req.user.id, entityId: review._id, entityType: 'Review', details: { team_id, stage, marks } });
      return ApiResponse.success(res, review, 201);
    } catch (error) {
      next(error);
    }
  }

  async publishReview(req, res, next) {
    try {
      const { id } = req.params;
      const review = await reviewService.publishReview(id);
      await AuditService.logEvent({ action: 'REVIEW_PUBLISH', userId: req.user.id, entityId: id, entityType: 'Review' });
      return ApiResponse.success(res, review);
    } catch (error) {
      next(error);
    }
  }
}
