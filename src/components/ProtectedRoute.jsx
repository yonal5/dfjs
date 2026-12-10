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
    return (
      <div className="grid min-h-[60vh] place-items-center font-serif text-[22px] text-scout-golden">
        Preparing your trail...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const role = String(user.role || "").toLowerCase().trim();
  const type = String(user.adminType || "").toLowerCase().trim();

  const isAdmin = role === "admin";

  // Admin-only pages
  if (admin || adminType || mainOnly) {
    if (!isAdmin) {
      return <Navigate to="/portal" replace />;
    }

    // Main administrator can access every admin page.
    if (type === "main") {
      return children;
    }

    // Restrict main administrator accounts page.
    if (mainOnly) {
      return (
        <Navigate
          to={destinations[type] || "/login"}
          replace
        />
      );
    }

    // Restrict each department to its own page.
    if (adminType && type !== adminType) {
      return (
        <Navigate
          to={destinations[type] || "/login"}
          replace
        />
      );
    }

    return children;
  }

  // Do not allow administrators to use the school portal.
  if (isAdmin) {
    return (
      <Navigate
        to={destinations[type] || "/login"}
        replace
      />
    );
  }

  return children;
}
