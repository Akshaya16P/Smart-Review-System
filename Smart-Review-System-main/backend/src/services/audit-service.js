import { Audit } from '../models/audit.js';

export class AuditService {
  static async logEvent({ action, userId, entityId = null, entityType = null, details = {} }) {
    try {
      const audit = new Audit({ action, userId, entityId, entityType, details });
      await audit.save();
    } catch (error) {
      console.error('[Audit Log Error]', error.message);
    }
  }

  static async getLogs(limit = 50, filters = {}) {
    try {
        return await Audit.find(filters)
          .populate('userId', 'name email role')
          .sort({ timestamp: -1 })
          .limit(limit);
    } catch (error) {
        throw error;
    }
  }
}
