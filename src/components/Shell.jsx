import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";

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
  const location = useLocation();

  const [open, setOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  // AUTOMATIC NOTIFICATION UPDATES
  useEffect(() => {
    if (!user) {
      setUnreadCount(0);
      return;
    }

    let active = true;
    let fetching = false;

    const loadNotifications = async () => {
      if (!active || fetching) return;

      fetching = true;

      try {
        const { data } = await api.get("/notifications/me");

        if (active) {
          setUnreadCount(Number(data.unreadCount) || 0);
        }
      } catch (error) {
        // Keep the previous count if the connection fails.
      } finally {
        fetching = false;
      }
    };

    // Load immediately
    loadNotifications();

    // Refresh every 15 seconds
    const interval = setInterval(() => {
      if (!document.hidden) {
        loadNotifications();
      }
    }, 15000);

    // Refresh when the user returns to the website
    const handleVisibility = () => {
      if (!document.hidden) {
        loadNotifications();
      }
    };

    window.addEventListener("focus", loadNotifications);

    document.addEventListener(
      "visibilitychange",
      handleVisibility
    );

    // Clean up
    return () => {
      active = false;

      clearInterval(interval);

      window.removeEventListener(
        "focus",
        loadNotifications
      );

      document.removeEventListener(
        "visibilitychange",
        handleVisibility
      );
    };
  }, [user, location.pathname]);

  // CLOSE MOBILE MENU
  const close = () => setOpen(false);

  // ADMIN DASHBOARD ROUTES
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

  const hasNotifications = unreadCount > 0;

  return (
    <div
      className={
        admin
          ? "min-h-screen bg-scout-background"
          : "flex min-h-screen flex-col bg-scout-background"
      }
    >

      {/* HEADER */}

      <header className="relative z-30 flex min-h-[82px] items-center justify-between border-b border-white/10 bg-scout-primary px-[5%] lg:px-[7.5%]">

        <SchoolLogo />

        {/* MOBILE MENU BUTTON */}

        <button
          type="button"
          className="relative flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-xl border-0 bg-transparent text-scout-surface transition-colors hover:bg-white/10 md:hidden"
          onClick={() => setOpen(current => !current)}
          aria-label="Toggle navigation"
          aria-expanded={open}
        >
          {open ? <X size={24} /> : <Menu size={24} />}

          {/* MOBILE NOTIFICATION INDICATOR */}

          {user && hasNotifications && !open && (
            <span className="absolute right-0 top-0 flex h-3 w-3">

              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-scout-accent opacity-75 motion-reduce:animate-none" />

              <span className="relative inline-flex h-3 w-3 rounded-full bg-scout-accent" />

            </span>
          )}

        </button>

        {/* NAVIGATION */}

        <nav
          className={`
            ${open ? "flex" : "hidden"}
            absolute left-0 right-0 top-full z-40
            flex-col items-stretch gap-2
            border-b border-scout-border
            bg-scout-primary px-[5%] py-4
            text-sm text-[#d7cdbd]
            md:relative md:flex md:flex-row
            md:items-center md:justify-end
            md:gap-4 md:border-0
            md:bg-transparent md:p-0
            xl:gap-7
          `}
        >

          {/* HOME */}

          <Link
            to="/"
            onClick={close}
            className="inline-flex items-center gap-2 rounded-lg px-3 py-2 transition-colors hover:bg-white/5 hover:text-white md:px-0 md:hover:bg-transparent"
          >
            <Home size={16} />
            Home
          </Link>

          {user ? (
            <>

              {/* ADMIN NAVIGATION */}

              {user.role === "admin" ? (
                <>

                  <Link
                    to={userDashboard}
                    onClick={close}
                    className="inline-flex items-center gap-2 rounded-lg px-3 py-2 transition-colors hover:bg-white/5 hover:text-white md:px-0 md:hover:bg-transparent"
                  >
                    <ShieldCheck size={16} />
                    Dashboard
                  </Link>

                  {/* MAIN ADMIN ONLY */}

                  {user.adminType === "main" && (
                    <Link
                      to="/admin/accounts"
                      onClick={close}
                      className="inline-flex items-center gap-2 rounded-lg px-3 py-2 transition-colors hover:bg-white/5 hover:text-white md:px-0 md:hover:bg-transparent"
                    >
                      <Settings size={16} />
                      Manage Admin Accounts
                    </Link>
                  )}

                </>
              ) : (

                /* SCHOOL PROFILE */

                <Link
                  to="/profile"
                  onClick={close}
                  className="inline-flex items-center gap-2 rounded-lg px-3 py-2 transition-colors hover:bg-white/5 hover:text-white md:px-0 md:hover:bg-transparent"
                >
                  <UserRound size={16} />
                  Profile
                </Link>

              )}

              {/* ANIMATED NOTIFICATIONS */}

              <Link
                to="/notifications"
                onClick={close}
                aria-label={
                  hasNotifications
                    ? `Notifications, ${unreadCount} unread`
                    : "Notifications"
                }
                className={`
                  relative inline-flex items-center
                  gap-2 rounded-xl px-3 py-2.5
                  transition-all duration-300
                  ${
                    hasNotifications
                      ? "bg-scout-accent/10 text-scout-accent ring-1 ring-scout-accent/20 hover:bg-scout-accent/20"
                      : "hover:bg-white/5 hover:text-white"
                  }
                `}
              >

                {/* BLINKING BELL */}

                <Bell
                  size={18}
                  className={
                    hasNotifications
                      ? "shrink-0 animate-pulse text-scout-accent motion-reduce:animate-none"
                      : "shrink-0"
                  }
                />

                {/* NOTIFICATION TEXT */}

                <span
                  className={
                    hasNotifications
                      ? "whitespace-nowrap font-bold"
                      : "whitespace-nowrap"
                  }
                >
                  Notifications
                </span>

                {/* ANIMATED NOTIFICATION COUNTER */}

                {hasNotifications && (
                  <span className="relative flex h-5 min-w-5 shrink-0 items-center justify-center">

                    {/* OUTER PULSING GLOW */}

                    <span
                      aria-hidden="true"
                      className="absolute inset-0 animate-ping rounded-full bg-scout-accent opacity-60 motion-reduce:animate-none"
                    />

                    {/* COUNTER */}

                    <span className="relative flex h-5 min-w-5 items-center justify-center rounded-full bg-scout-accent px-1 text-[10px] font-bold text-scout-primary shadow-[0_0_12px_#d9a62166]">

                      {unreadCount > 99
                        ? "99+"
                        : unreadCount}

                    </span>

                  </span>
                )}

              </Link>

              {/* USER NAME */}

              <span className="px-3 py-2 text-sm font-medium text-scout-surface md:px-0 md:py-0">
                {user.name}
              </span>

              {/* SIGN OUT */}

              <button
                type="button"
                className="inline-flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2.5 text-scout-surface transition-all hover:bg-red-500/10 hover:text-red-300 md:px-4 md:py-3"
                onClick={() => {
                  logout();
                  setUnreadCount(0);
                  close();
                }}
              >
                <LogOut size={16} />
                Sign out
              </button>

            </>
          ) : (
            <>

              {/* SIGN IN */}

              <Link
                to="/login"
                onClick={close}
                className="rounded-lg px-3 py-2 transition-colors hover:text-white md:px-0"
              >
                Sign in
              </Link>

              {/* CREATE ACCOUNT */}

              <Link
                to="/register"
                onClick={close}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-scout-accent px-4 py-3 font-semibold text-scout-secondary transition-all hover:bg-[#e8b83b] active:scale-95"
              >
                Create account
                <ArrowRight size={15} />
              </Link>

            </>
          )}

        </nav>

      </header>

      {/* PAGE CONTENT */}

      {children}

      {/* FOOTER */}

      <footer className="mt-auto flex flex-col justify-between gap-2 border-t border-scout-border px-[7.5%] py-5 text-[10px] tracking-wide text-scout-muted sm:flex-row">

        <span>
          © 2027 ST. Servatius College · Scout Hike Programme
        </span>

        <span>
          Explore with purpose. Return with stories.
        </span>

      </footer>

    </div>
  );
}
