import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { AuthProvider } from './contexts/AuthContext.jsx';
import { ToastProvider } from './contexts/ToastContext.jsx';
import { ThemeProvider } from './contexts/ThemeContext.jsx';
import { ProtectedRoute, AdminRoute } from './components/ProtectedRoute.jsx';

// Public pages (eager-load LandingPage for instant first-paint on /)
import LandingPage from './pages/public/LandingPage.jsx';
const Features = lazy(() => import('./pages/public/Features.jsx'));
const WorkoutsPublic = lazy(() => import('./pages/public/WorkoutsPublic.jsx'));
const About = lazy(() => import('./pages/public/About.jsx'));
const Contact = lazy(() => import('./pages/public/Contact.jsx'));
const Login = lazy(() => import('./pages/public/Login.jsx'));
const Register = lazy(() => import('./pages/public/Register.jsx'));
const ForgotPassword = lazy(() => import('./pages/public/ForgotPassword.jsx'));

// App pages
const Dashboard = lazy(() => import('./pages/app/Dashboard.jsx'));
const MyWorkouts = lazy(() => import('./pages/app/MyWorkouts.jsx'));
const ExerciseLibrary = lazy(() => import('./pages/app/ExerciseLibrary.jsx'));
const NutritionTracker = lazy(() => import('./pages/app/NutritionTracker.jsx'));
const ProgressTracking = lazy(() => import('./pages/app/ProgressTracking.jsx'));
const FitnessGoals = lazy(() => import('./pages/app/FitnessGoals.jsx'));
const Analytics = lazy(() => import('./pages/app/Analytics.jsx'));
const Reports = lazy(() => import('./pages/app/Reports.jsx'));
const Notifications = lazy(() => import('./pages/app/Notifications.jsx'));
const Profile = lazy(() => import('./pages/app/Profile.jsx'));
const Settings = lazy(() => import('./pages/app/Settings.jsx'));
const Support = lazy(() => import('./pages/app/Support.jsx'));

// Admin pages
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard.jsx'));
const UserManagement = lazy(() => import('./pages/admin/UserManagement.jsx'));
const SupportManagement = lazy(() => import('./pages/admin/SupportManagement.jsx'));
const SystemReports = lazy(() => import('./pages/admin/SystemReports.jsx'));

function PageLoader() {
  return (
    <div className="min-h-screen bg-[#080A08] flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="w-10 h-10 border-[3px] border-[#292F29] border-t-[#B6FF00] rounded-full spinner" />
        <p className="text-[#A1A1AA] font-space-grotesk font-bold uppercase tracking-[0.22em] text-[11px]">
          Loading FitTrack Pro
        </p>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ThemeProvider>
        <BrowserRouter>
          <AuthProvider>
            <ToastProvider>
              <Suspense fallback={<PageLoader />}>
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/features" element={<Features />} />
              <Route path="/workouts" element={<WorkoutsPublic />} />
              <Route path="/about" element={<About />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />

              {/* Protected App Routes */}
              <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
              <Route path="/my-workouts" element={<ProtectedRoute><MyWorkouts /></ProtectedRoute>} />
              <Route path="/exercise-library" element={<ProtectedRoute><ExerciseLibrary /></ProtectedRoute>} />
              <Route path="/nutrition" element={<ProtectedRoute><NutritionTracker /></ProtectedRoute>} />
              <Route path="/progress" element={<ProtectedRoute><ProgressTracking /></ProtectedRoute>} />
              <Route path="/goals" element={<ProtectedRoute><FitnessGoals /></ProtectedRoute>} />
              <Route path="/analytics" element={<ProtectedRoute><Analytics /></ProtectedRoute>} />
              <Route path="/reports" element={<ProtectedRoute><Reports /></ProtectedRoute>} />
              <Route path="/notifications" element={<ProtectedRoute><Notifications /></ProtectedRoute>} />
              <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
              <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
              <Route path="/support" element={<ProtectedRoute><Support /></ProtectedRoute>} />

              {/* Admin Routes */}
              <Route path="/admin" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
              <Route path="/admin/users" element={<AdminRoute><UserManagement /></AdminRoute>} />
              <Route path="/admin/support" element={<AdminRoute><SupportManagement /></AdminRoute>} />
              <Route path="/admin/reports" element={<AdminRoute><SystemReports /></AdminRoute>} />

              {/* Fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
            </Suspense>
          </ToastProvider>
        </AuthProvider>
      </BrowserRouter>
      </ThemeProvider>
    </MotionConfig>
  );
}
