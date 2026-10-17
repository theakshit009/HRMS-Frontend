import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

import { Toaster } from 'react-hot-toast';

// Auth Context
import { AuthProvider, useAuth } from './context/AuthContext';

// Layout Structure
import Layout from './components/layout/Layout';

// Auth Guard
import ProtectedRoute from './components/auth/ProtectedRoute';

// === Public Pages ===
import LoginPage from './auth/pages/LoginPage';
import ForgotPasswordPage from './auth/pages/ForgotPasswordPage';

// === HR Pages ===
import HRDashboard from './hr/dashboard/pages/HRDashboard';
import AddEmployee from './hr/onboarding/pages/AddEmployee';
import AllAttendande from './hr/attendance/pages/AllAttendande';
import ManualAttendance from './hr/attendance/pages/ManualAttendance';
import AttendanceSettings from './hr/attendance/pages/AttendanceSettings';

// === Employee Pages ===
import MarkMyAttendance from './emp/attendance/pages/MarkMyAttendance';
import MyAttendance from './emp/attendance/pages/MyAttendance';
import MyProfile from './emp/profile/pages/MyProfile';

/**
 * RootRedirect evaluates the logged in user based on role 
 * and sends them to the correct dashboard path.
 */
const RootRedirect = () => {
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) return null; // Or a loading spinner

  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (user?.role === 'HR') return <Navigate to="/hr/dashboard" replace />;
  else return <Navigate to="/emp/face-attendance" replace />;
  
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <Toaster position="top-right" />
        <Routes>
        {/* ---- Public Routes ---- */}
        {/* Exposed openly; internal redirects logic typically handled conditionally inside LoginPage on mount if already authenticated */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />

        {/* ---- Root Check ---- */}
        {/* Redirects based on user profile and auth state */}
        <Route path="/" element={<RootRedirect />} />

        {/* ---- Protected Routes (Requires Authentication + Shared Layout) ---- */}
        <Route element={<Layout />}>
          
          {/* Group: HR Only Paths */}
          <Route element={<ProtectedRoute allowedRoles={['HR']} />}>
            <Route path="/hr/dashboard" element={<HRDashboard />} />
            <Route path="/hr/onboarding" element={<AddEmployee />} />
            <Route path="/hr/all-attendance" element={<AllAttendande />} />
            <Route path="/hr/manual-attendance" element={<ManualAttendance />} />
            <Route path="/hr/attendance-settings" element={<AttendanceSettings />} />
          </Route>

          {/* Group: Employee & HR Common Paths */}
          <Route element={<ProtectedRoute allowedRoles={['Employee', 'HR']} />}>
            <Route path="/emp/face-attendance" element={<MarkMyAttendance />} />
            <Route path="/emp/my-attendance" element={<MyAttendance />} />
            <Route path="/emp/profile" element={<MyProfile />} />
          </Route>

        </Route>

        {/* Fallback Catch-All Route */}
        <Route path="*" element={<RootRedirect />} />
      </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;