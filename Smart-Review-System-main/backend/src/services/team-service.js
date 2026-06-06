import { TeamRepository } from '../repositories/team-repository.js';
import { ProjectRepository } from '../repositories/project-repository.js';
import { AIService } from './ai-service.js';

const teamRepo = new TeamRepository();
const projectRepo = new ProjectRepository();
const aiService = new AIService();

/**
 * Team Service
 * Business logic layer for Team management
 */
export class TeamService {
  async getAllTeams(filters) {
    try {
      const { user, ...queryFilters } = filters;
      let finalQuery = { ...queryFilters };

      if (user.role === 'TEAM_MEMBER' || user.role === 'LEADER') {
        finalQuery.members = user.id;
      } else if (user.role === 'GUIDE') {
        finalQuery.guide_id = user.id;
      }

      return await teamRepo.findAll(finalQuery);
    } catch (error) {
      throw error;
    }
  }

  async getTeamById(teamId) {
    try {
      const team = await teamRepo.findById(teamId);
      if (!team) {
        const error = new Error('Team not found');
        error.statusCode = 404;
        error.code = 'TEAM_NOT_FOUND';
        throw error;
      }
      return team;
    } catch (error) {
      throw error;
    }
  }

  async createTeam(data) {
    try {
      const existingTeams = await teamRepo.findAll({});
      const targetTexts = existingTeams.map(t => `${t.project_title} ${t.project_description || ''}`);
      const sourceText = `${data.project_title} ${data.project_description || ''}`;

      // AI Similarity Check
      const scores = await aiService.calculateSimilarity(sourceText, targetTexts);
      
      const maxScore = scores.length > 0 ? Math.max(...scores) : 0;
      const matchedProjects = scores
        .map((score, index) => ({ 
          team_id: existingTeams[index]._id,
          project_title: existingTeams[index].project_title,
          score 
        }))
        .filter(p => p.score > 0.5)
        .sort((a, b) => b.score - a.score)
        .slice(0, 5);

      const teamData = {
        ...data,
        similarity_results: {
          max_score: maxScore,
          matches: matchedProjects
        }
      };

      const team = await teamRepo.create(teamData);
      
      // Create initial project record
      await projectRepo.create({
        title: teamData.project_title,
        description: teamData.project_description,
        team_id: team._id,
        status: 'draft'
      });

      return team;
    } catch (error) {
      throw error;
    }
  }

  async updateTeam(id, updateData) {
    try {
      const team = await teamRepo.update(id, updateData);
      if (!team) {
        const error = new Error('Team not found');
        error.statusCode = 404;
        error.code = 'TEAM_NOT_FOUND';
        throw error;
      }
      return team;
    } catch (error) {
      throw error;
    }
  }
}
