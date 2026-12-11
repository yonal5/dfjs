import { Navigate } from "react-router-dom";
import { useAuth } from "../auth";

const destinations = {
  main: "/admin",
  registration: "/admin/registration",
  event: "/admin/events",
  checkpoint: "/admin/checkpoints"
};

export default function ProtectedRoute({
  children,
  admin = false,
  adminType = null,
  mainOnly = false,
  shared = false
}) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-scout-background">
        <div className="flex flex-col items-center gap-4">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-scout-border border-t-scout-golden" />

          <p className="text-sm font-semibold text-scout-primary">
            Preparing your trail...
          </p>
        </div>
      </div>
    );
  }

  // Authentication required
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const isAdmin = user.role === "admin";

  const dashboardPath =
    destinations[user.adminType] || "/admin/access";

  // Shared pages: schools and administrators
  if (shared && !admin && !adminType && !mainOnly) {
    return children;
  }

  // Protected administrator pages
  if (admin || adminType || mainOnly) {
    if (!isAdmin) {
      return <Navigate to="/portal" replace />;
    }

    // Main administrator has full access
    if (user.adminType === "main") {
      return children;
    }

    // Main administrator only
    if (mainOnly) {
      return <Navigate to={dashboardPath} replace />;
    }

    // Department permission check
    if (adminType && user.adminType !== adminType) {
      return <Navigate to={dashboardPath} replace />;
    }

    return children;
  }

  // Prevent administrators accessing school-only pages
  if (isAdmin) {
    return <Navigate to={dashboardPath} replace />;
  }

  return children;
}
