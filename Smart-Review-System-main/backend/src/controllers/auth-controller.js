import authService from '../services/auth-service.js';
import { ApiResponse } from '../utils/responses/api-response.js';

const sendAuthError = (res, error) => {
  const statusCode = error.statusCode || 500;
  const errorCode = error.code || (statusCode === 400 ? 'BAD_REQUEST' : 'AUTH_ERROR');
  return ApiResponse.error(res, error.message || 'Authentication failed', errorCode, statusCode);
};

export async function login(req, res, next) {
  try {
    const email = String(req.body?.email || '').trim();
    const password = String(req.body?.password || '');

    if (!email || !password) {
      return ApiResponse.error(res, 'Email and password are required', 'MISSING_CREDENTIALS', 400);
    }

    const result = await authService.login(email, password);
    return ApiResponse.success(res, result, 200, 'Login successful');
  } catch (error) {
    if (error.statusCode) {
      return sendAuthError(res, error);
    }
    return next(error);
  }
}

export async function refresh(req, res, next) {
  try {
    const refreshToken = String(req.body?.refreshToken || '').trim();

    if (!refreshToken) {
      return ApiResponse.error(res, 'Refresh token is required', 'MISSING_REFRESH_TOKEN', 400);
    }

    const result = await authService.refresh(refreshToken);
    return ApiResponse.success(res, result, 200, 'Token refreshed');
  } catch (error) {
    if (error.statusCode) {
      return sendAuthError(res, error);
    }
    return next(error);
  }
}

export async function register(req, res, next) {
  try {
    const result = await authService.register(req.body || {});
    return ApiResponse.success(res, result, 201, 'User registered successfully');
  } catch (error) {
    if (error.statusCode) {
      return sendAuthError(res, error);
    }
    return next(error);
  }
}
