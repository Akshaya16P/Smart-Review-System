import { body, param } from 'express-validator';

/**
 * Review Validation Schemas
 */
export const createReviewValidator = [
  body('team_id').notEmpty().withMessage('Team ID is required'),
  body('stage').isInt({ min: 1, max: 7 }).withMessage('Stage must be between 1 and 7'),
  body('marks').isInt({ min: 0, max: 100 }).withMessage('Marks must be between 0 and 100'),
  body('remarks').trim().notEmpty().withMessage('Remarks are required').isLength({ min: 10 }).withMessage('Remarks must be at least 10 characters long')
];

export const reviewIdValidator = [
  param('id').isMongoId().withMessage('Invalid review ID')
];
