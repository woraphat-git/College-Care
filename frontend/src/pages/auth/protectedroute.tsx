import React from 'react';
import { Navigate } from 'react-router-dom';
import {
  getHomePathForRole,
  getStoredRole,
  isRoleAllowed,
  type UserRole,
} from '../../utils/roles';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles: readonly UserRole[];
}

const ProtectedRoute = ({ children, allowedRoles }: ProtectedRouteProps) => {
  const token = localStorage.getItem('token');
  const currentRole = getStoredRole();

  if (!token) {
    return <Navigate to="/auth/login" replace />;
  }

  if (!currentRole) {
    return <Navigate to="/auth/login" replace />;
  }

  if (!isRoleAllowed(currentRole, allowedRoles)) {
    return <Navigate to={getHomePathForRole(currentRole)} replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;