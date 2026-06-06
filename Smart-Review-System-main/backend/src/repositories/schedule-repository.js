import Schedule from '../models/schedule-model.js';
import { BaseRepository } from './base-repository.js';

/**
 * Schedule Repository
 */
export class ScheduleRepository extends BaseRepository {
  constructor() {
    super(Schedule);
  }

  async findByTeam(teamId) {
    try {
      return await this.model.find({ team_id: teamId }).populate('guide_id panel_member_ids');
    } catch (error) {
      throw error;
    }
  }

  async findAll(filter = {}) {
    try {
      return await this.model.find(filter).sort({ scheduled_date: 1 });
    } catch (error) {
      throw error;
    }
  }
}
