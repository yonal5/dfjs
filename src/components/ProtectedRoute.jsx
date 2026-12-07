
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

  // Every admin account can access every admin department.
  if (admin || adminType) {
    if (user.role !== "admin") {
      return <Navigate to="/portal" replace />;
    }

    return children;
  }

  // Keep school accounts out of admin pages.
  if (user.role === "admin") {
    return <Navigate to="/admin" replace />;
  }

  return children;
}
