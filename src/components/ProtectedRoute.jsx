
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
  mainOnly = false
}) {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="loading">Preparing your trail...</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (admin || adminType || mainOnly) {
    if (user.role !== "admin") {
      return <Navigate to="/portal" replace />;
    }

    if (mainOnly && user.adminType !== "main") {
      return (
        <Navigate
          to={destinations[user.adminType] || "/"}
          replace
        />
      );
    }

    if (
      adminType &&
      user.adminType !== "main" &&
      user.adminType !== adminType
    ) {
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
    return (
      <Navigate
        to={destinations[user.adminType] || "/"}
        replace
      />
    );
  }

  return children;
}
