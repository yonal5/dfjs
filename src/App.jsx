import { Routes, Route, Navigate } from "react-router-dom";

import { AuthProvider } from "./auth";

import HomePage from "./pages/HomePage";
import AuthPage from "./pages/AuthPage";
import AdminLogin from "./pages/AdminLogin";
import AdminAccess from "./pages/AdminAccess";
import SchoolPortal from "./pages/SchoolPortal";
import ProfilePage from "./pages/ProfilePage";
import AdminDashboard from "./pages/AdminDashboard";
import AdminAccounts from "./pages/AdminAccounts";
import RegistrationDashboard from "./pages/RegistrationDashboard";
import EventDashboard from "./pages/EventDashboard";
import CheckpointDashboard from "./pages/CheckpointDashboard";

import ProtectedRoute from "./components/ProtectedRoute";
import NotFound from "./pages/NotFound";

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />

      {/* School account pages */}
      <Route
        path="/login"
        element={<AuthPage mode="login" />}
      />

      <Route
        path="/register"
        element={<AuthPage mode="register" />}
      />

      {/* Separate administrator login pages */}
      <Route
        path="/admin/login/main"
        element={<AdminLogin adminType="main" />}
      />

      <Route
        path="/admin/login/registration"
        element={<AdminLogin adminType="registration" />}
      />

      <Route
        path="/admin/login/event"
        element={<AdminLogin adminType="event" />}
      />

      <Route
        path="/admin/login/checkpoint"
        element={<AdminLogin adminType="checkpoint" />}
      />

      {/* School portal */}
      <Route
        path="/portal"
        element={
          <ProtectedRoute>
            <SchoolPortal />
          </ProtectedRoute>
        }
      />

      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <ProfilePage />
          </ProtectedRoute>
        }
      />

      {/* Main Admin */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute adminType="main">
            <AdminDashboard />
          </ProtectedRoute>
        }
      />
      <Route
          path="/admin/accounts"
          element={
            <ProtectedRoute adminType="main">
              <AdminAccounts />
            </ProtectedRoute>
          }
        />
      {/* Department dashboards */}
      <Route
        path="/admin/registration"
        element={
          <ProtectedRoute adminType="registration">
            <RegistrationDashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/events"
        element={
          <ProtectedRoute adminType="event">
            <EventDashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/checkpoints"
        element={
          <ProtectedRoute adminType="checkpoint">
            <CheckpointDashboard />
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
<Route path="/admin-access" element={<AdminAccess />} />
export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}
