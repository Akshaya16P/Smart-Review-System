import express from 'express';
import { ReviewController } from '../controllers/review-controller.js';
import { createReviewValidator, reviewIdValidator } from '../validators/review-validator.js';
import { validate } from '../middleware/validate.js';
import { auth, authorize } from '../middleware/auth.js';

const router = express.Router();
const reviewController = new ReviewController();

/**
 * Review Routes
 */
router.get('/', auth, reviewController.getTeamReviews);
router.post('/', auth, authorize('admin', 'guide', 'panel'), createReviewValidator, validate, reviewController.submitReview);
router.patch('/:id/publish', auth, authorize('admin', 'guide'), reviewIdValidator, validate, reviewController.publishReview);

export default router;
