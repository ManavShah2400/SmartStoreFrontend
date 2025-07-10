import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { handleError } from './Common/utils';

const RequireAuth = ({ children, requiredRole }) => {
  const location = useLocation();

  // Example: check localStorage or context for auth status
  const isAuthenticated = localStorage.getItem('token');
  const isAuthorizedRole = localStorage.getItem('role');

  if (!isAuthenticated) {
    // Redirect to /login and remember the attempted URL
    return <Navigate to="/" state={{ from: location }} replace />;
  }

  //Check for roles
  if (requiredRole && isAuthorizedRole !== requiredRole) {
      handleError('You are not authorized');
    return <Navigate to="/dashboard" state={{ from: location }} replace />;
  }

  return children;
};

export default RequireAuth;
