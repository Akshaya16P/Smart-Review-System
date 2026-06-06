import User from '../models/user-model.js';

/**
 * User Repository
 * Data access layer for User entities
 */
export class UserRepository {
  async findById(id) {
    try {
      return await User.findById(id).select('-password');
    } catch (error) {
      throw error;
    }
  }

  async findByEmail(email) {
    try {
      return await User.findOne({ email: String(email).toLowerCase() });
    } catch (error) {
      throw error;
    }
  }

  async findAll(filter = {}) {
    try {
      return await User.find(filter).select('-password').sort({ created_at: -1 });
    } catch (error) {
      throw error;
    }
  }

  async findByRole(roles) {
    const roleList = Array.isArray(roles) ? roles : [roles];
    return await User.find({ role: { $in: roleList } }).select('-password');
  }

  async countByRole(roles) {
    const roleList = Array.isArray(roles) ? roles : [roles];
    return await User.countDocuments({ role: { $in: roleList } });
  }

  async create(userData) {
    try {
      const user = new User(userData);
      return await user.save();
    } catch (error) {
      throw error;
    }
  }

  async update(id, updateData) {
    try {
      return await User.findByIdAndUpdate(id, updateData, { 
        new: true, 
        runValidators: true 
      }).select('-password');
    } catch (error) {
      throw error;
    }
  }
}
