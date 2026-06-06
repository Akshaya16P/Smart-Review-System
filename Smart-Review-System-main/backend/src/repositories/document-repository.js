import Document from '../models/document-model.js';

/**
 * Document Repository
 * Data access layer for Document entities
 */
export class DocumentRepository {
  async findByTeam(teamId) {
    try {
      return await Document.find({ team_id: teamId, deleted_at: null }).sort({ created_at: -1 });
    } catch (error) {
      throw error;
    }
  }

  async findAll(filter = {}) {
    try {
        return await Document.find({ ...filter, deleted_at: null }).sort({ created_at: -1 });
    } catch (error) {
        throw error;
    }
  }

  async findLatestForSimilarity(excludedTeamId = null) {
    try {
      const query = { is_latest: true, deleted_at: null };
      if (excludedTeamId) {
        query.team_id = { $ne: excludedTeamId };
      }
      return await Document.find(query).sort({ created_at: -1 });
    } catch (error) {
      throw error;
    }
  }

  async findByStage(teamId, stage) {
    try {
      return await Document.find({ team_id: teamId, stage, deleted_at: null }).sort({ version: -1 });
    } catch (error) {
      throw error;
    }
  }

  async create(docData) {
    try {
      const doc = new Document(docData);
      return await doc.save();
    } catch (error) {
      throw error;
    }
  }

  async findById(id) {
    try {
      return await Document.findOne({ _id: id, deleted_at: null });
    } catch (error) {
      throw error;
    }
  }

  async update(id, updateData) {
    try {
      return await Document.findByIdAndUpdate(id, updateData, { new: true, runValidators: true });
    } catch (error) {
      throw error;
    }
  }

  async softDelete(id) {
    try {
      return await Document.findByIdAndUpdate(id, { deleted_at: new Date(), is_latest: false }, { new: true });
    } catch (error) {
      throw error;
    }
  }
}
