import { ApiResponse } from '../utils/responses/api-response.js';
import { TeamRepository } from '../repositories/team-repository.js';
import { UserRepository } from '../repositories/user-repository.js';
import { DocumentRepository } from '../repositories/document-repository.js';
import { ReviewRepository } from '../repositories/review-repository.js';
import { ProjectRepository } from '../repositories/project-repository.js';
import { ScheduleRepository } from '../repositories/schedule-repository.js';
import mongoose from 'mongoose';
import { Audit } from '../models/audit.js';

const teamRepo = new TeamRepository();
const userRepo = new UserRepository();
const docRepo = new DocumentRepository();
const reviewRepo = new ReviewRepository();
const projectRepo = new ProjectRepository();
const scheduleRepo = new ScheduleRepository();

export class DashboardController {
  async getDashboardData(req, res, next) {
    try {
      const { id, role } = req.user;
      const databaseReady = mongoose.connection.readyState === 1;

      if (!databaseReady) {
        return ApiResponse.success(res, this.getDemoDashboardData(role, id));
      }

      let data = {};

      switch (role) {
        case 'SUPER_ADMIN':
        case 'ADMIN':
          data = await this.getAdminDashboardData();
          break;
        case 'GUIDE':
        case 'MENTOR':
          data = await this.getGuideDashboardData(id);
          break;
        case 'LEADER':
        case 'TEAM_MEMBER':
          data = await this.getStudentDashboardData(id);
          break;
        case 'PANEL':
          data = await this.getPanelDashboardData(id);
          break;
        default:
          return ApiResponse.error(res, 'Role not recognized', 'UNAUTHORIZED', 401);
      }

      return ApiResponse.success(res, data);
    } catch (error) {
      next(error);
    }
  }

  getDemoDashboardData(role, userId) {
    switch (role) {
      case 'SUPER_ADMIN':
      case 'ADMIN':
        return {
          stats: {
            totalTeams: 0,
            totalStudents: 0,
            totalGuides: 0,
            pendingReviews: 0,
            completionRate: 0,
          },
          teams: [],
          recentActivity: [],
        };
      case 'GUIDE':
      case 'MENTOR':
        return {
          assignedTeams: [],
          reviews: [],
          stats: {
            activeTeams: 0,
            pendingEvaluations: 0,
            upcomingEventsCount: 0,
          },
        };
      case 'LEADER':
      case 'TEAM_MEMBER':
        return {
          team: { name: 'Unassigned', stage: 1, members: [] },
          project: null,
          documents: [],
          reviews: [],
          guide: null,
          upcomingEvents: [],
          userId,
        };
      case 'PANEL':
        return {
          teams: [],
          stats: {
            assignedTeams: 0,
            pendingEvaluations: 0,
          },
        };
      default:
        return {};
    }
  }

  async getAdminDashboardData() {
    const teams = await teamRepo.findAll();
    const studentsCount = await userRepo.countByRole(['LEADER', 'TEAM_MEMBER']);
    const guidesCount = await userRepo.countByRole(['GUIDE', 'MENTOR']);
    const totalReviews = await reviewRepo.findAll();
    
    // Fetch real recent activity from audit logs
    const activities = await Audit.find()
      .populate('userId', 'name role')
      .sort({ timestamp: -1 })
      .limit(5);

    return {
      stats: {
        totalTeams: teams.length,
        totalStudents: studentsCount,
        totalGuides: guidesCount,
        pendingReviews: teams.filter(t => t.stage < 8).length,
        completionRate: teams.length > 0 ? (teams.filter(t => t.stage === 8).length / teams.length) * 100 : 0
      },
      teams: teams.map(t => ({
          ...t,
          avgMarks: t.avgMarks || 0
      })),
      recentActivity: activities.map(a => ({
        _id: a._id,
        action: a.action,
        user: a.userId?.name || 'System',
        timestamp: a.timestamp,
        entityType: a.entityType
      }))
    };
  }

  async getGuideDashboardData(guideId) {
    const assignedTeams = await teamRepo.findAll({ guide_id: guideId });
    const teamIds = assignedTeams.map(t => t._id);
    const reviews = await reviewRepo.findAll({ team_id: { $in: teamIds } });
    const upcomingEvents = await scheduleRepo.findAll({ 
        team_id: { $in: teamIds },
        scheduled_date: { $gte: new Date() }
    });

    return {
      assignedTeams,
      reviews,
      stats: {
        activeTeams: assignedTeams.length,
        pendingEvaluations: assignedTeams.filter(t => t.stage < 8).length,
        upcomingEventsCount: upcomingEvents.length
      }
    };
  }

  async getStudentDashboardData(userId) {
    const userTeam = await teamRepo.findOne({ 
        members: userId 
    });
    
    if (!userTeam) {
        return { 
            team: { name: 'Unassigned', stage: 1, members: [] }, 
            project: null, 
            documents: [], 
            reviews: [] 
        };
    }

    const teamProject = await projectRepo.findOne({ team_id: userTeam._id });
    const teamDocs = await docRepo.findAll({ team_id: userTeam._id });
    const teamReviews = await reviewRepo.findAll({ team_id: userTeam._id });
    const guide = userTeam.guide_id ? await userRepo.findById(userTeam.guide_id) : null;
    const upcomingEvents = await scheduleRepo.findAll({ 
        team_id: userTeam._id,
        scheduled_date: { $gte: new Date() }
    });

    return {
      team: userTeam,
      project: teamProject,
      documents: teamDocs,
      reviews: teamReviews,
      guide: guide ? { id: guide._id, name: guide.name, email: guide.email } : null,
      upcomingEvents
    };
  }

  async getPanelDashboardData(panelId) {
    // Panel usually sees all teams at high stages
    const teams = await teamRepo.findAll({ stage: { $gte: 4 } });
    return {
        teams,
        stats: {
            assignedTeams: teams.length,
            pendingEvaluations: teams.length // Simplified
        }
    };
  }
}
