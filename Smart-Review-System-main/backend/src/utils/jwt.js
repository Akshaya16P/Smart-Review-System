import jwt from 'jsonwebtoken';
import config from '../config/index.js';

export function normalizeRole(role) {
  const normalizedRole = String(role || '').toUpperCase();

  if (normalizedRole === 'STUDENT') return 'TEAM_MEMBER';
  if (normalizedRole === 'HOD') return 'ADMIN';

  return normalizedRole;
}

export function generateAccessToken(payload) {
  return jwt.sign(payload, config.jwt.secret, { expiresIn: config.jwt.expiresIn });
}

export function generateRefreshToken(payload) {
  return jwt.sign(payload, config.jwt.refreshSecret, { expiresIn: config.jwt.refreshExpiresIn });
}

export function verifyAccessToken(token) {
  return jwt.verify(token, config.jwt.secret);
}

export function verifyRefreshToken(token) {
  return jwt.verify(token, config.jwt.refreshSecret);
}

export function normalizeAuthPayload(user) {
  return {
    id: user._id || user.id,
    name: user.name,
    email: user.email,
    role: normalizeRole(user.role)
  };
}
