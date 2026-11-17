import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const ProtectedRoute = ({ children, allowedRole }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <p style={{ color: 'var(--slate-500)', fontWeight: 500 }}>Loading session...</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRole && user.role.toLowerCase() !== allowedRole.toLowerCase()) {

    const redirectPath = user.role.toLowerCase() === 'recruiter'
      ? '/recruiter/dashboard'
      : '/applicant/dashboard';
    return <Navigate to={redirectPath} replace />;
  }

  return children;
};
