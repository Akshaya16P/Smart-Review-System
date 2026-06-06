import Batch from '../models/batch-model.js';

/**
 * Batch Repository
 * Data access layer for Batch entities
 */
export class BatchRepository {
  async findAll() {
    try {
      return await Batch.find().sort({ year: -1 });
    } catch (error) {
      throw error;
    }
  }

  async findActive() {
    try {
      return await Batch.findOne({ is_active: true });
    } catch (error) {
      throw error;
    }
  }

  async create(batchData) {
    try {
      const batch = new Batch(batchData);
      return await batch.save();
    } catch (error) {
      throw error;
    }
  }

  async update(id, updateData) {
    try {
      return await Batch.findByIdAndUpdate(id, updateData, { new: true });
    } catch (error) {
      throw error;
    }
  }
}
