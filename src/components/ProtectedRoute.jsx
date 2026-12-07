import { Navigate } from "react-router-dom";
import { useAuth } from "../auth";

export default function ProtectedRoute({
  children,
  admin = false,
  adminType = null
}) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="loading">
        Preparing your trail...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (admin || adminType) {
    if (user.role !== "admin") {
      return <Navigate to="/portal" replace />;
    }

    // Main Admin can open every department dashboard.
    if (
      adminType &&
      user.adminType !== "main" &&
      user.adminType !== adminType
    ) {
      const destinations = {
        main: "/admin",
        registration: "/admin/registration",
        event: "/admin/events",
        checkpoint: "/admin/checkpoints"
      };

      return (
        <Navigate
          to={destinations[user.adminType] || "/"}
          replace
        />
      );
    }

    return children;
  }

  if (user.role === "admin") {
    const destinations = {
      main: "/admin",
      registration: "/admin/registration",
      event: "/admin/events",
      checkpoint: "/admin/checkpoints"
    };

    return (
      <Navigate
        to={destinations[user.adminType] || "/admin"}
        replace
      />
    );
  }

  return children;
}