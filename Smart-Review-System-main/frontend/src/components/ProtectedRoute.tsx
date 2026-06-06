import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuthStore, UserRole } from '@/stores/auth-store';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles: UserRole[];
}

const ROLE_HIERARCHY: Record<UserRole, number> = {
  SUPER_ADMIN: 5,
  ADMIN: 4,
  LEADER: 3,
  GUIDE: 2,
  MENTOR: 2,
  PANEL: 2,
  TEAM_MEMBER: 1,
};

const roleHomePaths: Record<UserRole, string> = {
  SUPER_ADMIN: '/admin/dashboard',
  ADMIN: '/admin/dashboard',
  LEADER: '/student/dashboard',
  GUIDE: '/guide/dashboard',
  MENTOR: '/guide/dashboard',
  PANEL: '/panel/dashboard',
  TEAM_MEMBER: '/student/dashboard',
};

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, allowedRoles }) => {
  const { isAuthenticated, user } = useAuthStore();
  const location = useLocation();

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  const userLevel = ROLE_HIERARCHY[user.role] || 0;
  const hasAccess = allowedRoles.some(role => {
    const requiredLevel = ROLE_HIERARCHY[role] || 0;
    return userLevel >= requiredLevel;
  });

  if (!hasAccess) {
    const redirect = roleHomePaths[user.role] || '/login';
    return <Navigate to={redirect} replace />;
  }

  return <>{children}</>;
};

export { roleHomePaths };
