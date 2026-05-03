import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const ProtectedRoute = ({ allowedRoles }) => {
  const location = useLocation();
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) return null; // Wait for hydration

  const role = user?.role;

  // If user is not logged in, redirect them to the generic login page
  if (!isAuthenticated) {
    // Pass the attempted location so you can redirect back later
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // If specific roles are required and the user's role isn't among them
  if (allowedRoles && (!role || !allowedRoles.includes(role))) {
    // Redirect based on their actual role to their default view
    if (role === 'HR') return <Navigate to="/hr/dashboard" replace />;
    if (role === 'EMP') return <Navigate to="/emp/face-attendance" replace />;
    
    // Fallback if role is unrecognized
    return <Navigate to="/login" replace />;
  }

  // If authenticated and role matches, render out the child routes
  return <Outlet />;
};

export default ProtectedRoute;
