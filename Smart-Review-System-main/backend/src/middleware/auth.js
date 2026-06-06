import config from '../config/index.js';
import User from '../models/user-model.js';
import { normalizeRole, verifyAccessToken } from '../utils/jwt.js';
import mongoose from 'mongoose';
import { findDemoUserById } from '../utils/demo-users.js';

const ROLE_HIERARCHY = {
  SUPER_ADMIN: 6,
  ADMIN: 5,
  HOD: 5,
  LEADER: 4,
  GUIDE: 3,
  MENTOR: 3,
  PANEL: 3,
  TEAM_MEMBER: 2,
  STUDENT: 2,
};

export async function auth(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'Access token required' });
  }

  try {
    const token = header.split(' ')[1];
    const decoded = verifyAccessToken(token);

    if (!decoded || !decoded.id) {
      return res.status(401).json({ success: false, message: 'Invalid token' });
    }

    const databaseReady = mongoose.connection.readyState === 1;

    if (databaseReady && mongoose.isValidObjectId(decoded.id)) {
      const user = await User.findById(decoded.id).select('-password');

      if (user) {
        if (!user.is_active) {
          return res.status(403).json({ success: false, message: 'Account is deactivated' });
        }

        req.user = { id: user._id, name: user.name, email: user.email, role: normalizeRole(user.role) };
        return next();
      }
    }

    const demoUser = findDemoUserById(decoded.id);
    if (demoUser && demoUser.is_active !== false) {
      req.user = { id: demoUser.id, name: demoUser.name, email: demoUser.email, role: normalizeRole(demoUser.role) };
      return next();
    }

    return res.status(401).json({ success: false, message: 'User not found' });
  } catch (err) {
    const isExpired = err?.name === 'TokenExpiredError';
    const message = isExpired || config.nodeEnv === 'production' ? 'Invalid or expired token' : err.message;
    return res.status(401).json({ success: false, message });
  }
}

export function authorize(...requiredRoles) {
  const flatRoles = requiredRoles.flat();
  return (req, res, next) => {
    if (!req.user?.role) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }

    const userRole = normalizeRole(req.user.role);
    const userLevel = ROLE_HIERARCHY[userRole] || 0;
    const normalizedRequiredRoles = flatRoles.map((role) => normalizeRole(role));

    // Check if user has any of the required roles or a higher role in the hierarchy
    const hasPermission = normalizedRequiredRoles.some(role => {
      const requiredLevel = ROLE_HIERARCHY[role] || 0;
      return userLevel >= requiredLevel;
    });

    if (!hasPermission) {
      return res.status(403).json({ success: false, message: 'Insufficient permissions' });
    }
    next();
  };
}

