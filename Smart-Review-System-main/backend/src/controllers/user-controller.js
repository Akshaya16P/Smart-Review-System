import { UserRepository } from '../repositories/user-repository.js';
import { ApiResponse } from '../utils/responses/api-response.js';

const userRepo = new UserRepository();

/**
 * User Controller
 * Handles user-related operations including students and guides
 */
export const getUsers = async (req, res, next) => {
  try {
    const { role } = req.query;
    const filter = {};
    
    if (role) {
      filter.role = role.toUpperCase();
    }

    const users = await userRepo.findAll(filter);
    return ApiResponse.success(res, users, 200);
  } catch (error) {
    next(error);
  }
};

export const getStudents = async (req, res, next) => {
  try {
    const students = await userRepo.findByRole(['TEAM_MEMBER', 'LEADER']);
    return ApiResponse.success(res, students, 200);
  } catch (error) {
    next(error);
  }
};

export const createUser = async (req, res, next) => {
  try {
    const { name, email, role, password = '123456', ...rest } = req.body;
    
    if (!name || !email || !role) {
      return ApiResponse.error(res, 'Name, email, and role are required', 'MISSING_FIELDS', 400);
    }

    const existingUser = await userRepo.findByEmail(email);
    if (existingUser) {
      return ApiResponse.error(res, 'User with this email already exists', 'USER_EXISTS', 400);
    }

    const user = await userRepo.create({ name, email, role, password, ...rest });
    const { password: _, ...userWithoutPassword } = user.toObject();
    
    return ApiResponse.success(res, userWithoutPassword, 201);
  } catch (error) {
    next(error);
  }
};

export const deleteUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    
    const user = await userRepo.findById(id);
    if (!user) {
      return ApiResponse.error(res, 'User not found', 'NOT_FOUND', 404);
    }

    await userRepo.update(id, { is_active: false }); // Soft delete preferred for production
    return ApiResponse.success(res, { message: 'User deactivated successfully' }, 200);
  } catch (error) {
    next(error);
  }
};
