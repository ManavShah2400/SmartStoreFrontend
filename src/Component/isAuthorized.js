import React, { useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { handleError } from './Common/utils';
import { isTokenExpired } from './Common/utils';
import { useModules } from './Common/modules';

// requiredRole: one role ('Owner') or a list of roles (['Owner', 'Manager'])
// module: the page belongs to a module the store can switch off (see Common/modules.js)
const RequireAuth = ({ children, requiredRole, module }) => {
  const location = useLocation();

  const token = localStorage.getItem('token');
  const role = localStorage.getItem('role');
  const expired = !!token && isTokenExpired(token);
  const { has } = useModules();
  const allowed = !requiredRole || [].concat(requiredRole).includes(role);
  const moduleOn = has(module);

  // Toasts are side effects: show them after render, once
  useEffect(() => {
    if (expired) handleError('Your session has expired. Please log in again.', { toastId: 'session-expired' });
    else if (token && !allowed) handleError('You do not have access to that page', { toastId: 'no-access' });
    else if (token && !moduleOn) handleError('That section is turned off for this store. Turn it on in Store Settings > Business & Modules.', { toastId: 'module-off' });
  }, [expired, token, allowed, moduleOn]);

  if (!token || expired) {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (!allowed || !moduleOn) {
    return <Navigate to="/dashboard" state={{ from: location }} replace />;
  }

  return children;
};

export default RequireAuth;
