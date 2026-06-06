import { ProjectRepository } from '../repositories/project-repository.js';
import { TeamRepository } from '../repositories/team-repository.js';
import { ReviewRepository } from '../repositories/review-repository.js';
import { DocumentRepository } from '../repositories/document-repository.js';
import { ApiResponse } from '../utils/responses/api-response.js';

const projectRepo = new ProjectRepository();
const teamRepo = new TeamRepository();
const reviewRepo = new ReviewRepository();
const documentRepo = new DocumentRepository();

export class ReportController {
  async getProjectReport(req, res, next) {
    try {
      const { projectId } = req.params;

      const project = await projectRepo.findById(projectId);
      if (!project) return ApiResponse.error(res, 'Project not found', 'NOT_FOUND', 404);

      const team = await teamRepo.findById(project.team_id);
      const reviews = await reviewRepo.findAll({ team_id: project.team_id });
      const documents = await documentRepo.findAll({ team_id: project.team_id });

      return ApiResponse.success(res, {
        project,
        team,
        reviews,
        documents,
        timeline: project.timeline || []
      });
    } catch (error) {
      next(error);
    }
  }
}
