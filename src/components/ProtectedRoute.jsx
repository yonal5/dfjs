
import { Navigate } from "react-router-dom";
import { useAuth } from "../auth";

export default function ProtectedRoute({
  children,
  admin = false,
  adminType = null,
  mainOnly = false
}) {
  const { user, loading } = useAuth();
  const destinations = {
    main: "/admin",
    registration: "/admin/registration",
    event: "/admin/events",
    checkpoint: "/admin/checkpoints"
  };

  if (loading) {
    return <div className="loading">Preparing your trail...</div>;
  }

  if (admin || adminType || mainOnly) {
    if (user.role !== "admin") {
      return <Navigate to="/portal" replace />;
    }

    if (mainOnly && user.adminType !== "main") {
      return <Navigate to={destinations[user.adminType] || "/admin"} replace />;
    }

    if (
      adminType &&
      user.adminType !== "main" &&
      user.adminType !== adminType
    ) {
      return <Navigate to={destinations[user.adminType] || "/"} replace />;
    }

    return children;
  }

  // Keep school accounts out of admin pages.
  if (user.role === "admin") {
    return <Navigate to={destinations[user.adminType] || "/admin"} replace />;
  }

  return children;
}
