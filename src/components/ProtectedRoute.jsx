import { Navigate } from "react-router-dom";
import { useAuth } from "../auth";

export default function ProtectedRoute({ children, admin = false, adminOnly = false }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="loading">Preparing your trail...</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if ((admin || adminOnly) && user.role !== "admin") {
    return <Navigate to="/portal" replace />;
  }

  if (!admin && !adminOnly && user.role === "admin") {
    return <Navigate to="/admin" replace />;
  }

  return children;
}
