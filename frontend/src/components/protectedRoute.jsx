import React from 'react';
import { Navigate } from 'react-router-dom';
import { getStoredRole, getStoredToken } from '../utils/authStorage';

const ProtectedRoute = ({ children, allowedRole }) => {
  const token = getStoredToken();
  const userRole = getStoredRole();

  if (!token) {
    return <Navigate to="/login" />;
  }

  if (allowedRole && userRole !== allowedRole) {
    return <Navigate to={userRole === 'company' ? '/company-dashboard' : '/driver-dashboard'} />;
  }

  return children;
};

export default ProtectedRoute;
