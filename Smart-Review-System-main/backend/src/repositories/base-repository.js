/**
 * Base Repository
 * Provides common data access methods for all repositories
 */
export class BaseRepository {
  constructor(model) {
    this.model = model;
  }

  async findById(id) {
    try {
      return await this.model.findById(id);
    } catch (error) {
      throw error;
    }
  }

  async findAll(filter = {}, sort = { created_at: -1 }) {
    try {
      return await this.model.find(filter).sort(sort);
    } catch (error) {
      throw error;
    }
  }

  async create(data) {
    try {
      const entity = new this.model(data);
      return await entity.save();
    } catch (error) {
      throw error;
    }
  }

  async update(id, data) {
    try {
      return await this.model.findByIdAndUpdate(id, data, { 
        new: true, 
        runValidators: true 
      });
    } catch (error) {
      throw error;
    }
  }

  async delete(id) {
    try {
      return await this.model.findByIdAndDelete(id);
    } catch (error) {
      throw error;
    }
  }
}
