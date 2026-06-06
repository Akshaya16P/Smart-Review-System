import { ScheduleRepository } from '../repositories/schedule-repository.js';

const scheduleRepo = new ScheduleRepository();

/**
 * Schedule Service
 */
export class ScheduleService {
  async getSchedules(filters) {
    try {
      return await scheduleRepo.findAll(filters);
    } catch (error) {
      throw error;
    }
  }

  async getTeamSchedule(teamId) {
    try {
      return await scheduleRepo.findByTeam(teamId);
    } catch (error) {
      throw error;
    }
  }

  async createSchedule(data) {
    try {
      return await scheduleRepo.create(data);
    } catch (error) {
      throw error;
    }
  }
}
