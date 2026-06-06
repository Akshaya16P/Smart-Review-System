import { ApprovalRepository } from '../repositories/approval-repository.js';
import { ApiResponse } from '../utils/responses/api-response.js';

const approvalRepo = new ApprovalRepository();

export class ApprovalController {
  async getPending(req, res, next) {
    try {
      const approvals = await approvalRepo.findPending();
      return ApiResponse.success(res, approvals);
    } catch (error) {
      next(error);
    }
  }

  async approve(req, res, next) {
    try {
      const { id } = req.params;
      const approval = await approvalRepo.update(id, { 
        status: 'Approved', 
        approved_by: req.user.id,
        remarks: req.body.remarks 
      });
      return ApiResponse.success(res, approval);
    } catch (error) {
      next(error);
    }
  }
}
