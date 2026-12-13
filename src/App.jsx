import AdminQRManagement from "./pages/AdminQRManagement";
import { Routes, Route } from "react-router-dom";
import { AuthProvider } from "./auth";
import HomePage from "./pages/HomePage";
import AuthPage from "./pages/AuthPage";
import AdminLogin from "./pages/AdminLogin";
import OfflineQueueStatus from "./components/OfflineQueueStatus";
import SchoolPortal from "./pages/SchoolPortal";
import ProfilePage from "./pages/ProfilePage";
import AdminAccessPage from "./pages/AdminAccessPage";
import AdminDashboard from "./pages/AdminDashboard";
import AdminAccounts from "./pages/AdminAccounts";
import RegistrationDashboard from "./pages/RegistrationDashboard";
import EventDashboard from "./pages/EventDashboard";
import CheckpointDashboard from "./pages/CheckpointDashboard";
import HikeScanner from "./pages/HikeScanner";
import ProtectedRoute from "./components/ProtectedRoute";
import NotFound from "./pages/NotFound";
import NotificationsPage from "./pages/NotificationsPage";
import EmergencyCentre from "./pages/EmergencyCentre";
import CommandCentre from "./pages/CommandCentre";

function AppRoutes() {
  return (
    <Routes>
      {/* HOME */}
      <Route path="/" element={<HomePage />} />

      {/* SCHOOL AUTHENTICATION */}
      <Route
        path="/login"
        element={<AuthPage mode="login" />}
      />

      <Route
        path="/register"
        element={<AuthPage mode="register" />}
      />

      {/* ADMIN LOGIN PAGES */}
      <Route
        path="/admin/login/main"
        element={<AdminLogin adminType="main" />}
      />

      <Route
        path="/admin/login/registration"
        element={<AdminLogin adminType="registration" />}
      />
      <Route
        path="/admin/access"
        element={<AdminAccessPage />}
      />
      <Route
        path="/admin/login/event"
        element={<AdminLogin adminType="event" />}
      />

      <Route
        path="/admin/login/checkpoint"
        element={<AdminLogin adminType="checkpoint" />}
      />

      {/* SCHOOL PORTAL */}
      <Route
        path="/portal"
        element={
          <ProtectedRoute>
            <SchoolPortal />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/command"
        element={
          <ProtectedRoute mainOnly>
            <CommandCentre />
          </ProtectedRoute>
        }
      />
{/* ADMIN QR PASS MANAGEMENT */}
    <Route
      path="/admin/emergency"
      element={
        <ProtectedRoute adminType="checkpoint">
          <EmergencyCentre />
        </ProtectedRoute>
      }
    />
    <Route
      path="/admin/qr"
      element={
        <ProtectedRoute adminType="registration">
          <AdminQRManagement />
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

      {/* MAIN ADMINISTRATOR */}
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

      {/* REGISTRATION ADMINISTRATOR */}
      <Route
        path="/admin/registration"
        element={
          <ProtectedRoute adminType="registration">
            <RegistrationDashboard />
          </ProtectedRoute>
        }
      />

      {/* EVENT ORGANISER */}
      <Route
        path="/admin/events"
        element={
          <ProtectedRoute adminType="event">
            <EventDashboard />
          </ProtectedRoute>
        }
      />

      {/* CHECKPOINT ASSESSOR */}
      <Route
        path="/admin/checkpoints"
        element={
          <ProtectedRoute adminType="checkpoint">
            <CheckpointDashboard />
          </ProtectedRoute>
        }
      />

     {/* SHARED NOTIFICATION CENTRE */}
    <Route
      path="/notifications"
      element={
        <ProtectedRoute shared>
          <NotificationsPage />
        </ProtectedRoute>
      }
    />
      <Route path="/admin/hike" element={<ProtectedRoute adminType="checkpoint"><HikeScanner /></ProtectedRoute>} />
      {/* 404 */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
      <OfflineQueueStatus />
    </AuthProvider>
  );
}
