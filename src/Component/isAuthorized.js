import React, { useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { handleError } from './Common/utils';
import { isTokenExpired } from './Common/utils';

// requiredRole: one role ('Owner') or a list of roles (['Owner', 'Manager'])
const RequireAuth = ({ children, requiredRole }) => {
  const location = useLocation();

  const token = localStorage.getItem('token');
  const role = localStorage.getItem('role');
  const expired = !!token && isTokenExpired(token);
  const allowed = !requiredRole || [].concat(requiredRole).includes(role);

  // Toasts are side effects: show them after render, once
  useEffect(() => {
    if (expired) handleError('Your session has expired. Please log in again.', { toastId: 'session-expired' });
    else if (token && !allowed) handleError('You do not have access to that page', { toastId: 'no-access' });
  }, [expired, token, allowed]);

  if (!token || expired) {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (!allowed) {
    return <Navigate to="/dashboard" state={{ from: location }} replace />;
  }

  return children;
};

export default RequireAuth;
