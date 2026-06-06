import { ScheduleService } from '../services/schedule-service.js';
import { ApiResponse } from '../utils/responses/api-response.js';

const scheduleService = new ScheduleService();

export class ScheduleController {
  async getSchedules(req, res, next) {
    try {
      const schedules = await scheduleService.getSchedules(req.query);
      return ApiResponse.success(res, schedules);
    } catch (error) {
      next(error);
    }
  }

  async create(req, res, next) {
    try {
      const schedule = await scheduleService.createSchedule(req.body);
      return ApiResponse.success(res, schedule, 201);
    } catch (error) {
      next(error);
    }
  }
}
