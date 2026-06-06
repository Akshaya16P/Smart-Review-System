import { BatchService } from '../services/batch-service.js';
import { ApiResponse } from '../utils/responses/api-response.js';

const batchService = new BatchService();

/**
 * Batch Controller
 * Handles HTTP requests for Batch management
 */
export class BatchController {
  async getBatches(req, res, next) {
    try {
      const batches = await batchService.getAllBatches();
      return ApiResponse.success(res, batches);
    } catch (error) {
      next(error);
    }
  }

  async getActive(req, res, next) {
    try {
      const batch = await batchService.getActiveBatch();
      return ApiResponse.success(res, batch);
    } catch (error) {
      next(error);
    }
  }

  async create(req, res, next) {
    try {
      const batch = await batchService.createBatch(req.body);
      return ApiResponse.success(res, batch, 201);
    } catch (error) {
      next(error);
    }
  }
}
