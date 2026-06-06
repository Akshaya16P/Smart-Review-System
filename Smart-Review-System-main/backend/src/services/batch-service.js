import { BatchRepository } from '../repositories/batch-repository.js';

const batchRepo = new BatchRepository();

/**
 * Batch Service
 * Business logic layer for Batch management
 */
export class BatchService {
  async getAllBatches() {
    try {
      return await batchRepo.findAll();
    } catch (error) {
      throw error;
    }
  }

  async getActiveBatch() {
    try {
      return await batchRepo.findActive();
    } catch (error) {
      throw error;
    }
  }

  async createBatch(data) {
    try {
      // If new batch is active, deactivate others (domain rule)
      if (data.is_active) {
        const active = await batchRepo.findActive();
        if (active) {
          await batchRepo.update(active._id, { is_active: false });
        }
      }
      return await batchRepo.create(data);
    } catch (error) {
      throw error;
    }
  }
}
