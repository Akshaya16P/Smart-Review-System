import mongoose from 'mongoose';
import { UserRepository } from '../repositories/user-repository.js';
import { generateAccessToken, generateRefreshToken, normalizeAuthPayload, verifyRefreshToken } from '../utils/jwt.js';
import bcrypt from 'bcryptjs';
import { findDemoUserByEmail, findDemoUserById } from '../utils/demo-users.js';

const userRepo = new UserRepository();

export class AuthService {
  async login(email, password) {
    const normalizedEmail = String(email).trim().toLowerCase();

    const buildTokenResponse = (userRecord) => ({
      user: {
        id: userRecord._id || userRecord.id,
        name: userRecord.name,
        email: userRecord.email,
        role: userRecord.role,
      },
      accessToken: generateAccessToken(normalizeAuthPayload(userRecord)),
      refreshToken: generateRefreshToken(normalizeAuthPayload(userRecord)),
    });

    const verifyPassword = async (storedUser, candidatePassword) => {
      if (typeof storedUser.comparePassword === 'function') {
        return await storedUser.comparePassword(candidatePassword);
      }

      return await bcrypt.compare(candidatePassword, storedUser.password);
    };

    const databaseReady = mongoose.connection.readyState === 1;

    if (databaseReady) {
      try {
        const user = await userRepo.findByEmail(normalizedEmail);

        if (user) {
          const isMatch = await verifyPassword(user, password);
          if (!isMatch) {
            const error = new Error('Invalid email or password');
            error.statusCode = 401;
            error.code = 'INVALID_CREDENTIALS';
            throw error;
          }

          if (!user.is_active) {
            const error = new Error('Account is disabled');
            error.statusCode = 403;
            error.code = 'ACCOUNT_DISABLED';
            throw error;
          }

          return buildTokenResponse(user);
        }
      } catch (error) {
        if (error.statusCode) throw error;
        console.warn('[AuthService] Database login path failed, falling back to demo users:', error.message);
      }
    }

    const demoUser = findDemoUserByEmail(normalizedEmail);
    if (demoUser) {
      const isMatch = await bcrypt.compare(password, demoUser.password);
      if (!isMatch) {
        const error = new Error('Invalid email or password');
        error.statusCode = 401;
        error.code = 'INVALID_CREDENTIALS';
        throw error;
      }

      if (demoUser.is_active === false) {
        const error = new Error('Account is disabled');
        error.statusCode = 403;
        error.code = 'ACCOUNT_DISABLED';
        throw error;
      }

      return buildTokenResponse(demoUser);
    }

    const error = new Error('Invalid email or password');
    error.statusCode = 401;
    error.code = 'INVALID_CREDENTIALS';
    throw error;
  }

  async refresh(refreshToken) {
    if (!refreshToken) {
      const error = new Error('Refresh token is required');
      error.statusCode = 400;
      error.code = 'MISSING_REFRESH_TOKEN';
      throw error;
    }

    try {
      const payload = verifyRefreshToken(refreshToken);

      if (mongoose.connection.readyState === 1) {
        const user = await userRepo.findById(payload.id);

        if (user && user.is_active) {
          return {
            accessToken: generateAccessToken(normalizeAuthPayload(user)),
            refreshToken: generateRefreshToken(normalizeAuthPayload(user)),
          };
        }
      }

      const demoUser = findDemoUserById(payload.id);
      if (demoUser && demoUser.is_active) {
        return {
          accessToken: generateAccessToken(normalizeAuthPayload(demoUser)),
          refreshToken: generateRefreshToken(normalizeAuthPayload(demoUser)),
        };
      }

      const error = new Error('Invalid refresh token');
      error.statusCode = 401;
      error.code = 'INVALID_REFRESH_TOKEN';
      throw error;
    } catch (err) {
      const error = new Error('Invalid refresh token');
      error.statusCode = 401;
      error.code = 'INVALID_REFRESH_TOKEN';
      throw error;
    }
  }

  async register(userData) {
    const { email, password, name, role } = userData;

    if (!email || !password || !name || !role) {
      const error = new Error('Missing required registration fields');
      error.statusCode = 400;
      error.code = 'MISSING_REGISTRATION_FIELDS';
      throw error;
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const existingUser = await userRepo.findByEmail(normalizedEmail);
    if (existingUser) {
      const error = new Error('User already exists');
      error.statusCode = 400;
      error.code = 'USER_ALREADY_EXISTS';
      throw error;
    }

    const user = await userRepo.create({
      name,
      email: normalizedEmail,
      password,
      role: String(role).toUpperCase() || 'TEAM_MEMBER'
    });

    return {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role
    };
  }
}

export default new AuthService();
