import Team from '../models/team-model.js';

/**
 * Team Repository
 * Data access layer for Team entities
 */
export class TeamRepository {
  async findById(id) {
    try {
      return await Team.findById(id).populate('guide_id members batch_id');
    } catch (error) {
      throw error;
    }
  }

  async findOne(filter = {}) {
    try {
      return await Team.findOne(filter).populate('guide_id members batch_id');
    } catch (error) {
      throw error;
    }
  }

  async findAll(filter = {}) {
    try {
      return await Team.find(filter).populate('guide_id members batch_id');
    } catch (error) {
      throw error;
    }
  }

  async create(teamData) {
    try {
      const team = new Team(teamData);
      return await team.save();
    } catch (error) {
      throw error;
    }
  }

  async update(id, updateData) {
    try {
      return await Team.findByIdAndUpdate(id, updateData, { 
        new: true, 
        runValidators: true 
      });
    } catch (error) {
      throw error;
    }
  }
}
