
import { useState } from "react";
import { Link } from "react-router-dom";
import { Mountain, LogOut, ArrowRight, Menu, X, School } from "lucide-react";
import { useAuth } from "../auth";
import SchoolLogo from "./SchoolLogo";

export default function Shell({ children, admin = false }) {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);

  return (
    <div className={admin ? "app admin-app" : "app"}>
      <header className="topbar">

        <SchoolLogo  className = "w-01 h-auto"/>

        <button
          className="mobile-menu"
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>

        <nav className={open ? "nav open" : "nav"}>

          {user ? (
            <>
              <span className="nav-user">{user.name}</span>

              <button className="nav-logout" onClick={logout}>
                <LogOut size={16} /> Sign out
              </button>
            </>
          ) : (
            <>
              <Link to="/login">Sign in</Link>

              <Link className="nav-cta" to="/register">
                Create account <ArrowRight size={15} />
              </Link>
            </>
          )}

        </nav>
      </header>

      {children}

      <footer className="footer">
        <span>© 2026 ST. Servatius College· Scout Hike Programme</span>
        <span>Explore with purpose. Return with stories.</span>
      </footer>
    </div>
  );
}

