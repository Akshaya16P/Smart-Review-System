import { validationResult } from 'express-validator';
import { ApiResponse } from '../utils/responses/api-response.js';

/**
 * Validation Result Middleware
 * Checks for errors from express-validator
 */
export const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return ApiResponse.error(
      res, 
      'Validation Failed', 
      'VALIDATION_ERROR', 
      422
    );
  }
  next();
};
