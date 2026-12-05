import { useState } from "react";
import { Link } from "react-router-dom";
import { LogOut, ArrowRight, Menu, X, Home, UserRound, ShieldCheck } from "lucide-react";
import { useAuth } from "../auth";
import SchoolLogo from "./SchoolLogo";

export default function Shell({ children, admin = false }) {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <div className={admin ? "app admin-app" : "app"}>
      <header className="topbar">
        <SchoolLogo />
        <button className="mobile-menu" onClick={() => setOpen(!open)} aria-label="Toggle navigation">
          {open ? <X /> : <Menu />}
        </button>
        <nav className={open ? "nav open" : "nav"}>
          <Link to="/" onClick={close}><Home size={16} /> Home</Link>
          {user ? (
            <>
              {user.role === "admin" ? (
                <Link to="/admin" onClick={close}><ShieldCheck size={16} /> Admin</Link>
              ) : (
                <Link to="/profile" onClick={close}><UserRound size={16} /> Profile</Link>
              )}
              <span className="nav-user">{user.name}</span>
              <button className="nav-logout" onClick={() => { logout(); close(); }}>
                <LogOut size={16} /> Sign out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" onClick={close}>Sign in</Link>
              <Link className="nav-cta" to="/register" onClick={close}>Create account <ArrowRight size={15} /></Link>
            </>
          )}
        </nav>
      </header>
      {children}
      <footer className="footer">
        <span>© 2027 ST. Servatius College · Scout Hike Programme</span>
        <span>Explore with purpose. Return with stories.</span>
      </footer>
    </div>
  );
}
