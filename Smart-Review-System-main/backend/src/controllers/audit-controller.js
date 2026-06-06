import { AuditService } from '../services/audit-service.js';
import { ApiResponse } from '../utils/responses/api-response.js';

export class AuditController {
  async getAuditLogs(req, res, next) {
    try {
      const { limit = 100, action, entityType } = req.query;
      const filters = {};
      if (action) filters.action = action;
      if (entityType) filters.entityType = entityType;

      const logs = await AuditService.getLogs(Number(limit), filters);
      return ApiResponse.success(res, logs);
    } catch (error) {
      next(error);
    }
  }
}
