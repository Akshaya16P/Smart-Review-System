import { ProjectRepository } from '../repositories/project-repository.js';
import { TeamRepository } from '../repositories/team-repository.js';
import { ReviewRepository } from '../repositories/review-repository.js';
import { DocumentRepository } from '../repositories/document-repository.js';
import { socketService } from '../socket/socket-service.js';

const projectRepo = new ProjectRepository();
const teamRepo = new TeamRepository();
const reviewRepo = new ReviewRepository();
const docRepo = new DocumentRepository();

/**
 * Project Service
 * Handles project lifecycle, status updates, and reporting.
 * Removed global variable dependencies and integrated SocketService.
 */
export class ProjectService {
  async createProject(data) {
    try {
      const project = await projectRepo.create(data);
      socketService.emitToTeam(project.team_id, 'project:created', project);
      return project;
    } catch (error) {
      throw error;
    }
  }

  async getAllProjects() {
    return await projectRepo.findAll();
  }

  async getProjectByTeam(teamId) {
    return await projectRepo.findByTeamId(teamId);
  }

  async getProjectById(id) {
    return await projectRepo.findById(id);
  }

  async updateProject(id, data) {
    try {
      const updated = await projectRepo.update(id, data);
      socketService.emitToTeam(updated.team_id, 'project:updated', updated);
      return updated;
    } catch (error) {
      throw error;
    }
  }

  async updateStatus(id, status) {
    try {
      const updated = await projectRepo.update(id, { status });
      socketService.emitToTeam(updated.team_id, 'project:status_updated', updated);
      return updated;
    } catch (error) {
      throw error;
    }
  }

  async markForReview(id) {
    try {
      const updated = await projectRepo.update(id, { status: 'under_review' });
      socketService.emitToTeam(updated.team_id, 'project:review_requested', updated);
      return updated;
    } catch (error) {
      throw error;
    }
  }

  async getProjectReport(teamId) {
    try {
      const project = await projectRepo.findByTeamId(teamId);
      const team = await teamRepo.findById(teamId);
      const reviews = await reviewRepo.findByTeamId(teamId);
      const documents = await docRepo.findByTeamId(teamId);
      
      return {
        project,
        team,
        reviews,
        documents,
        generatedAt: new Date(),
        summary: `Intelligence dossier for ${project?.title || 'Active Team'}`
      };
    } catch (error) {
      throw error;
    }
  }
}
