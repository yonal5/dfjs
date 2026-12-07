
import { Routes, Route } from "react-router-dom";

import { AuthProvider } from "./auth";

import HomePage from "./pages/HomePage";
import AuthPage from "./pages/AuthPage";
import AdminLogin from "./pages/AdminLogin";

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

      {/* School authentication */}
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

      {/* School pages */}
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

      {/* Main Administrator */}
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
          <ProtectedRoute mainOnly>
            <AdminAccounts />
          </ProtectedRoute>
        }
      />

      {/* Registration Centre */}
      <Route
        path="/admin/registration"
        element={
          <ProtectedRoute adminType="registration">
            <RegistrationDashboard />
          </ProtectedRoute>
        }
      />

      {/* Event Organiser */}
      <Route
        path="/admin/events"
        element={
          <ProtectedRoute adminType="event">
            <EventDashboard />
          </ProtectedRoute>
        }
      />

      {/* Checkpoint Assessor */}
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

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}
