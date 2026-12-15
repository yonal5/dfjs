
import { Routes, Route } from "react-router-dom";
import { AuthProvider } from "./auth";

// ========================================
// PUBLIC PAGES
// ========================================

import HomePage from "./pages/HomePage";
import AuthPage from "./pages/AuthPage";
import AdminLogin from "./pages/AdminLogin";
import AdminAccessPage from "./pages/AdminAccessPage";
import NotFound from "./pages/NotFound";

// ========================================
// SCHOOL PAGES
// ========================================

import SchoolPortal from "./pages/SchoolPortal";
import ProfilePage from "./pages/ProfilePage";

// ========================================
// ADMINISTRATOR DASHBOARDS
// ========================================

import AdminDashboard from "./pages/AdminDashboard";
import AdminAccounts from "./pages/AdminAccounts";
import RegistrationDashboard from "./pages/RegistrationDashboard";
import EventDashboard from "./pages/EventDashboard";
import CheckpointDashboard from "./pages/CheckpointDashboard";

// ========================================
// ADVANCED FEATURES
// ========================================

import HikeScanner from "./pages/HikeScanner";
import NotificationsPage from "./pages/NotificationsPage";
import EmergencyCentre from "./pages/EmergencyCentre";
import CommandCentre from "./pages/CommandCentre";
import AdminQRManagement from "./pages/AdminQRManagement";
import HikeRouteMap from "./pages/HikeRouteMap";
import CertificateStudio from "./pages/CertificateStudio";
import EventPresentation from "./pages/EventPresentation";
import AdminChat from "./pages/AdminChat";
import ActivityCentre from "./pages/ActivityCentre";

// ========================================
// PHASE 2 — NEW FEATURES
// ========================================

import {
  RegistrationChecklist,
  PrintableRegistrationPack,
  LiveEventSchedule,
  StaffDutyRoster,
  EventSettingsCentre
} from "./pages/Phase2Pages";

// ========================================
// SHARED COMPONENTS
// ========================================

import ProtectedRoute from "./components/ProtectedRoute";
import OfflineQueueStatus from "./components/OfflineQueueStatus";

// ========================================
// APPLICATION ROUTES
// ========================================

function AppRoutes() {
  return (
    <Routes>

      {/* ========================================
          HOME
      ======================================== */}

      <Route
        path="/"
        element={<HomePage />}
      />

      {/* ========================================
          SCHOOL AUTHENTICATION
      ======================================== */}

      <Route
        path="/login"
        element={<AuthPage mode="login" />}
      />

      <Route
        path="/register"
        element={<AuthPage mode="register" />}
      />

      {/* ========================================
          ADMIN ACCESS
      ======================================== */}

      <Route
        path="/admin/access"
        element={<AdminAccessPage />}
      />

      {/* ========================================
          ADMIN LOGIN PAGES
      ======================================== */}

      <Route
        path="/admin/login/main"
        element={<AdminLogin adminType="main" />}
      />

      <Route
        path="/admin/login/registration"
        element={
          <AdminLogin adminType="registration" />
        }
      />

      <Route
        path="/admin/login/event"
        element={<AdminLogin adminType="event" />}
      />

      <Route
        path="/admin/login/checkpoint"
        element={
          <AdminLogin adminType="checkpoint" />
        }
      />

      {/* ========================================
          SCHOOL PORTAL
      ======================================== */}

      <Route
        path="/portal"
        element={
          <ProtectedRoute>
            <SchoolPortal />
          </ProtectedRoute>
        }
      />

      {/* ========================================
          SCHOOL PROFILE
      ======================================== */}

      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <ProfilePage />
          </ProtectedRoute>
        }
      />

      {/* ========================================
          MAIN ADMINISTRATOR
      ======================================== */}

      <Route
        path="/admin"
        element={
          <ProtectedRoute adminType="main">
            <AdminDashboard />
          </ProtectedRoute>
        }
      />

      {/* ========================================
          ADMIN ACCOUNT MANAGEMENT
      ======================================== */}

      <Route
        path="/admin/accounts"
        element={
          <ProtectedRoute mainOnly>
            <AdminAccounts />
          </ProtectedRoute>
        }
      />

      {/* ========================================
          REGISTRATION ADMINISTRATOR
      ======================================== */}

      <Route
        path="/admin/registration"
        element={
          <ProtectedRoute adminType="registration">
            <RegistrationDashboard />
          </ProtectedRoute>
        }
      />

      {/* ========================================
          EVENT ORGANISER
      ======================================== */}

      <Route
        path="/admin/events"
        element={
          <ProtectedRoute adminType="event">
            <EventDashboard />
          </ProtectedRoute>
        }
      />

      {/* ========================================
          CHECKPOINT ASSESSOR
      ======================================== */}

      <Route
        path="/admin/checkpoints"
        element={
          <ProtectedRoute adminType="checkpoint">
            <CheckpointDashboard />
          </ProtectedRoute>
        }
      />

      {/* ========================================
          QR PASS MANAGEMENT
      ======================================== */}

      <Route
        path="/admin/qr"
        element={
          <ProtectedRoute adminType="registration">
            <AdminQRManagement />
          </ProtectedRoute>
        }
      />

      {/* ========================================
          HIKE SCANNER
      ======================================== */}

      <Route
        path="/admin/hike"
        element={
          <ProtectedRoute adminType="checkpoint">
            <HikeScanner />
          </ProtectedRoute>
        }
      />

      {/* ========================================
          EMERGENCY SOS
      ======================================== */}

      <Route
        path="/admin/emergency"
        element={
          <ProtectedRoute adminType="checkpoint">
            <EmergencyCentre />
          </ProtectedRoute>
        }
      />

      {/* ========================================
          LIVE COMMAND CENTRE
      ======================================== */}

      <Route
        path="/admin/command"
        element={
          <ProtectedRoute mainOnly>
            <CommandCentre />
          </ProtectedRoute>
        }
      />

      {/* ========================================
          INTERACTIVE HIKE ROUTE MAP
      ======================================== */}

      <Route
        path="/admin/hike-map"
        element={
          <ProtectedRoute mainOnly>
            <HikeRouteMap />
          </ProtectedRoute>
        }
      />

      {/* ========================================
          CERTIFICATE STUDIO
      ======================================== */}

      <Route
        path="/admin/certificate-studio"
        element={
          <ProtectedRoute mainOnly>
            <CertificateStudio />
          </ProtectedRoute>
        }
      />

      {/* ========================================
          EVENT PRESENTATION
      ======================================== */}

      <Route
        path="/admin/event-presentation"
        element={
          <ProtectedRoute mainOnly>
            <EventPresentation />
          </ProtectedRoute>
        }
      />

      {/* ========================================
          ADMIN CHAT
      ======================================== */}

      <Route
        path="/admin/chat"
        element={
          <ProtectedRoute admin>
            <AdminChat />
          </ProtectedRoute>
        }
      />

      {/* ========================================
          ADVANCED ACTIVITY LOGS
      ======================================== */}

      <Route
        path="/admin/activity-centre"
        element={
          <ProtectedRoute mainOnly>
            <ActivityCentre />
          </ProtectedRoute>
        }
      />

      {/* ========================================
          SHARED NOTIFICATION CENTRE
      ======================================== */}

      <Route
        path="/notifications"
        element={
          <ProtectedRoute shared>
            <NotificationsPage />
          </ProtectedRoute>
        }
      />

      {/* ========================================
          PHASE 2 FEATURE 01
          SCHOOL REGISTRATION CHECKLIST
      ======================================== */}

      <Route
        path="/registration-checklist"
        element={
          <ProtectedRoute shared>
            <RegistrationChecklist />
          </ProtectedRoute>
        }
      />

      {/* ========================================
          PHASE 2 FEATURE 02
          LIVE EVENT SCHEDULE
      ======================================== */}

      <Route
        path="/event-schedule"
        element={
          <ProtectedRoute shared>
            <LiveEventSchedule />
          </ProtectedRoute>
        }
      />

      {/* ========================================
          PHASE 2 FEATURE 03
          PRINTABLE REGISTRATION PACK
      ======================================== */}

      <Route
        path="/registration-pack"
        element={
          <ProtectedRoute shared>
            <PrintableRegistrationPack />
          </ProtectedRoute>
        }
      />

      {/* ========================================
          PHASE 2 FEATURE 04
          STAFF DUTY ROSTER
      ======================================== */}

      <Route
        path="/admin/duty-roster"
        element={
          <ProtectedRoute admin>
            <StaffDutyRoster />
          </ProtectedRoute>
        }
      />

      {/* ========================================
          PHASE 2 FEATURE 05
          EVENT SETTINGS CENTRE
      ======================================== */}

      <Route
        path="/admin/event-settings"
        element={
          <ProtectedRoute mainOnly>
            <EventSettingsCentre />
          </ProtectedRoute>
        }
      />

      {/* ========================================
          404 PAGE — KEEP LAST
      ======================================== */}

      <Route
        path="*"
        element={<NotFound />}
      />

    </Routes>
  );
}

// ========================================
// MAIN APPLICATION
// ========================================

export default function App() {
  return (
    <AuthProvider>

      <AppRoutes />

      <OfflineQueueStatus />

    </AuthProvider>
  );
}
