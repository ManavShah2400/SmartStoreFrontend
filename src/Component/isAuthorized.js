import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { handleError } from './Common/utils';
import { isTokenExpired } from './Common/utils';

const RequireAuth = ({ children, requiredRole }) => {
  const location = useLocation();

  const token = localStorage.getItem('token');
  const role = localStorage.getItem('role');
  if (!token || isTokenExpired(token)) {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    handleError('Your session has expired. Please log in again.');
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  //Check for roles
  if (requiredRole && role !== requiredRole) {
    handleError('You are not authorized');
    return <Navigate to="/dashboard" state={{ from: location }} replace />;
  }

  return children;
};

export default RequireAuth;
