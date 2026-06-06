import { ProjectService } from '../services/project-service.js';
import { TeamService } from '../services/team-service.js';
import { AuditService } from '../services/audit-service.js';
import { ApiResponse } from '../utils/responses/api-response.js';

const projectService = new ProjectService();
const teamService = new TeamService();

export class ProjectController {
  async getProject(req, res, next) {
    try {
      const { teamId } = req.query;
      const { id: userId, role } = req.user;

      // If no teamId provided, and user is ADMIN, return all
      if (!teamId && ['ADMIN', 'SUPER_ADMIN'].includes(role)) {
          const projects = await projectService.getAllProjects();
          return ApiResponse.success(res, projects);
      }

      if (!teamId) {
        return ApiResponse.error(res, 'teamId is required', 'MISSING_PARAM', 400);
      }

      const project = await projectService.getProjectByTeam(teamId);
      
      if (!project) {
        return ApiResponse.error(res, 'Project not found', 'NOT_FOUND', 404);
      }

      // Security check
      const team = await teamService.getTeamById(teamId);
      const isMember = team?.members?.some(m => String(m._id || m) === String(userId));
      const isGuide = String(team?.guide_id?._id || team?.guide_id) === String(userId);
      const isAdmin = ['ADMIN', 'SUPER_ADMIN'].includes(role);

      if (!isMember && !isGuide && !isAdmin) {
        return ApiResponse.error(res, 'Access denied to this project node', 'FORBIDDEN', 403);
      }

      return ApiResponse.success(res, project);
    } catch (error) {
      next(error);
    }
  }

  async updateProject(req, res, next) {
    try {
      const { id } = req.params;
      const { id: userId, role } = req.user;
      const data = req.body;

      const project = await projectService.getProjectById(id);
      if (!project) return ApiResponse.error(res, 'Project not found', 'NOT_FOUND', 404);

      if (role !== 'LEADER' && role !== 'ADMIN' && role !== 'SUPER_ADMIN') {
        return ApiResponse.error(res, 'Only leaders can edit project details', 'FORBIDDEN', 403);
      }

      const updated = await projectService.updateProject(id, data);
      await AuditService.logEvent({ action: 'PROJECT_UPDATE', userId, entityId: id, entityType: 'Project', details: { keys: Object.keys(data) } });
      return ApiResponse.success(res, updated);
    } catch (error) {
      next(error);
    }
  }

  async updateStatus(req, res, next) {
    try {
      const { id } = req.params;
      const { status } = req.body;
      const validStatuses = ['draft', 'submitted', 'under_review', 'approved'];
      
      if (!validStatuses.includes(status)) {
        return ApiResponse.error(res, 'Invalid status', 'INVALID_STATUS', 400);
      }

      const updated = await projectService.updateStatus(id, status);
      await AuditService.logEvent({ action: 'PROJECT_STATUS_UPDATE', userId: req.user.id, entityId: id, entityType: 'Project', details: { status } });
      return ApiResponse.success(res, updated);
    } catch (error) {
      next(error);
    }
  }

  async updateTimeline(req, res, next) {
    try {
      const { id } = req.params;
      const { timeline } = req.body;
      const { role, id: userId } = req.user;

      if (role !== 'LEADER' && role !== 'ADMIN' && role !== 'SUPER_ADMIN') {
        return ApiResponse.error(res, 'Permission denied', 'FORBIDDEN', 403);
      }

      const updated = await projectService.updateProject(id, { timeline });
      await AuditService.logEvent({ action: 'PROJECT_TIMELINE_UPDATE', userId, entityId: id, entityType: 'Project' });
      return ApiResponse.success(res, updated);
    } catch (error) {
      next(error);
    }
  }

  async markForReview(req, res, next) {
    try {
      const { id } = req.params;
      const updated = await projectService.markForReview(id);
      await AuditService.logEvent({ action: 'PROJECT_SUBMIT_REVIEW', userId: req.user.id, entityId: id, entityType: 'Project' });
      return ApiResponse.success(res, updated);
    } catch (error) {
      next(error);
    }
  }

  async createProject(req, res, next) {
    try {
      const { title, description, team_id, ...data } = req.body;
      const projectData = {
        title,
        description,
        team_id,
        status: 'submitted',
        ...data
      };
      const project = await projectService.createProject(projectData);
      await AuditService.logEvent({ action: 'PROJECT_CREATE', userId: req.user.id, entityId: project._id, entityType: 'Project', details: { title } });
      return ApiResponse.success(res, project, 201, 'Project created successfully');
    } catch (error) {
      next(error);
    }
  }

  async getReport(req, res, next) {
    try {
      const { id } = req.params;
      const report = await projectService.getProjectReport(id);
      return ApiResponse.success(res, report);
    } catch (error) {
      next(error);
    }
  }
}
