import { TeamService } from '../services/team-service.js';
import { ApiResponse } from '../utils/responses/api-response.js';
import { AuditService } from '../services/audit-service.js';

const teamService = new TeamService();

/**
 * Team Controller
 * Handles HTTP requests for Team management
 */
export class TeamController {
  /**
   * Get all teams
   */
  async getTeams(req, res, next) {
    try {
      const filters = { ...req.query, user: req.user };
      const teams = await teamService.getAllTeams(filters);
      return ApiResponse.success(res, teams);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get team by ID
   */
  async getTeamById(req, res, next) {
    try {
      const { id } = req.params;
      const team = await teamService.getTeamDetails(id);
      return ApiResponse.success(res, team);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Create new team
   */
  async createTeam(req, res, next) {
    try {
      const { project_title, project_description, problem_statement, proposed_solution, members, batch_id } = req.body;
      const team = await teamService.createTeam({
        project_title,
        project_description,
        problem_statement,
        proposed_solution,
        members,
        batch_id,
        stage: 1,
        status: 'Pending',
        avg_marks: 0
      });
      await AuditService.logEvent({ action: 'TEAM_CREATE', userId: req.user.id, entityId: team._id, entityType: 'Team', details: { title: project_title } });
      return ApiResponse.success(res, team, 201);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Update team
   */
  async updateTeam(req, res, next) {
    try {
      const { id } = req.params;
      const team = await teamService.updateTeam(id, req.body);
      await AuditService.logEvent({ action: 'TEAM_UPDATE', userId: req.user.id, entityId: id, entityType: 'Team', details: { keys: Object.keys(req.body) } });
      return ApiResponse.success(res, team);
    } catch (error) {
      next(error);
    }
  }

}
