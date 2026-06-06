import Review from '../models/review-model.js';

/**
 * Review Repository
 * Data access layer for Review entities
 */
export class ReviewRepository {
  async findByTeamId(teamId) {
    try {
      return await Review.find({ team_id: teamId }).sort({ stage: 1 });
    } catch (error) {
      throw error;
    }
  }

  async create(reviewData) {
    try {
      const review = new Review(reviewData);
      return await review.save();
    } catch (error) {
      throw error;
    }
  }

  async findAll(filter = {}) {
    try {
      return await Review.find(filter).sort({ created_at: -1 });
    } catch (error) {
      throw error;
    }
  }

  async update(id, data) {
    try {
      return await Review.findByIdAndUpdate(id, data, { new: true });
    } catch (error) {
      throw error;
    }
  }
}
