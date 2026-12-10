import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  LogOut,
  ArrowRight,
  Menu,
  X,
  Home,
  UserRound,
  ShieldCheck,
  Settings,
  Bell
} from "lucide-react";

import { useAuth } from "../auth";
import SchoolLogo from "./SchoolLogo";
import api from "../api";

export default function Shell({ children, admin = false }) {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!user) return;
    api.get("/notifications/me").then(({ data }) => setUnreadCount(data.unreadCount || 0)).catch(() => {});
  }, [user]);

  const close = () => setOpen(false);

  const dashboardPath = {
    main: "/admin",
    registration: "/admin/registration",
    event: "/admin/events",
    checkpoint: "/admin/checkpoints"
  };

  const userDashboard =
    user?.role === "admin"
      ? dashboardPath[user.adminType] || "/admin"
      : "/portal";

  return (
    <div className={admin ? "min-h-screen bg-scout-background" : "min-h-screen flex flex-col bg-scout-background"}>
      <header className="relative z-30 flex min-h-[82px] items-center justify-between border-b border-white/10 bg-scout-primary px-[7.5%]">
        <SchoolLogo />

        <button
          className="hidden h-11 w-11 items-center justify-center border-0 bg-transparent text-scout-surface md:hidden"
          onClick={() => setOpen(!open)}
          aria-label="Toggle navigation"
          aria-expanded={open}
        >
          {open ? <X /> : <Menu />}
        </button>

        <nav className={`${open ? "flex" : "hidden"} absolute left-0 right-0 top-full z-40 flex-col items-stretch gap-2 border-b border-scout-border bg-scout-primary px-[5%] py-4 text-sm text-[#d7cdbd] md:relative md:flex md:flex-row md:items-center md:justify-end md:gap-7 md:border-0 md:bg-transparent md:p-0`}>
          <Link className="inline-flex items-center gap-2 px-3 py-2 md:px-0" to="/" onClick={close}>
            <Home size={16} />
            Home
          </Link>

          {user ? (
            <>
              {user.role === "admin" ? (
                <>
                  <Link className="inline-flex items-center gap-2 px-3 py-2 md:px-0" to={userDashboard} onClick={close}>
                    <ShieldCheck size={16} />
                    Dashboard
                  </Link>

                  {user.adminType === "main" && (
                    <Link className="inline-flex items-center gap-2 px-3 py-2 md:px-0" to="/admin/accounts" onClick={close}>
                      <Settings size={16} />
                      Manage Admin Accounts
                    </Link>
                  )}
                </>
              ) : (
                <Link className="inline-flex items-center gap-2 px-3 py-2 md:px-0" to="/profile" onClick={close}>
                  <UserRound size={16} />
                  Profile
                </Link>
              )}

              <Link className="relative inline-flex items-center gap-2 px-3 py-2 md:px-0" to="/notifications" onClick={close}>
                <Bell size={17} /> Notifications
                {unreadCount > 0 && <span className="grid min-w-5 h-5 place-items-center rounded-full bg-scout-accent px-1 text-[10px] font-bold text-scout-primary">{unreadCount > 99 ? "99+" : unreadCount}</span>}
              </Link>
              <span className="px-3 py-2 text-sm md:px-0 md:py-0">{user.name}</span>

              <button
                className="inline-flex items-center gap-2 px-3 py-2 text-scout-surface md:px-4 md:py-3"
                onClick={() => {
                  logout();
                  close();
                }}
              >
                <LogOut size={16} />
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link className="px-3 py-2 md:px-0" to="/login" onClick={close}>Sign in</Link>

              <Link
                className="inline-flex items-center justify-center gap-2 rounded-sm bg-scout-accent px-4 py-3 text-scout-secondary"
                to="/register"
                onClick={close}
              >
                Create account
                <ArrowRight size={15} />
              </Link>
            </>
          )}
        </nav>
      </header>

      {children}

      <footer className="mt-auto flex flex-col justify-between gap-2 border-t border-scout-border px-[7.5%] py-5 text-[10px] tracking-wide text-scout-muted sm:flex-row">
        <span>© 2027 ST. Servatius College · Scout Hike Programme</span>
        <span>Explore with purpose. Return with stories.</span>
      </footer>
    </div>
  );
}
