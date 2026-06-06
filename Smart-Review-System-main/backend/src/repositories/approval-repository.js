import Approval from '../models/approval-model.js';
import { BaseRepository } from './base-repository.js';

/**
 * Approval Repository
 */
export class ApprovalRepository extends BaseRepository {
  constructor() {
    super(Approval);
  }

  async findPending() {
    try {
      return await this.model.find({ status: 'Pending' }).populate('team requested_by');
    } catch (error) {
      throw error;
    }
  }
}
