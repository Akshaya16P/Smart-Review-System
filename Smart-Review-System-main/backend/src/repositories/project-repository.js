import Project from '../models/project-model.js';

/**
 * Project Repository
 * Data access layer for Project entities
 */
export class ProjectRepository {
  async findById(id) {
    try {
      return await Project.findById(id).populate('team_id');
    } catch (error) {
      throw error;
    }
  }

  async findOne(filter = {}) {
    try {
      return await Project.findOne(filter).populate('team_id');
    } catch (error) {
      throw error;
    }
  }

  async findByTeamId(teamId) {
    try {
      return await Project.findOne({ team_id: teamId }).populate('team_id');
    } catch (error) {
      throw error;
    }
  }

  async findAll(filter = {}) {
    try {
      return await Project.find(filter).populate('team_id').sort({ updated_at: -1 });
    } catch (error) {
      throw error;
    }
  }

  async create(projectData) {
    try {
      const project = new Project(projectData);
      return await project.save();
    } catch (error) {
      throw error;
    }
  }

  async update(id, updateData) {
    try {
      return await Project.findByIdAndUpdate(id, updateData, { 
        new: true, 
        runValidators: true 
      });
    } catch (error) {
      throw error;
    }
  }
}
