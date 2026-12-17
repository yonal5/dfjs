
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
  Bell,
  ChevronDown,
  LayoutDashboard,
  QrCode,
  ScanLine,
  Radio,
  AlertTriangle,
  CodeXml,
  History as ActivityIcon,
  Map as HikeMapIcon,
  Award as CertificateIcon,
  Monitor as PresentationIcon,
  MessageCircle as AdminChatIcon
} from "lucide-react";

import {
  ClipboardCheck as Phase2CheckIcon,
  CalendarDays as Phase2CalendarIcon,
  Printer as Phase2PrintIcon,
  Users as Phase2RosterIcon
} from "lucide-react";

import { useAuth } from "../auth";
import SchoolLogo from "./SchoolLogo";
import EmergencyAlert from "./EmergencyAlert";
import api from "../api";
import LanguageButton from "../i18n/LanguageButton";

// ========================================
// DEPARTMENT CONFIGURATION
// ========================================

const dashboardPaths = {
  main: "/admin",
  registration: "/admin/registration",
  event: "/admin/events",
  checkpoint: "/admin/checkpoints"
};

const departmentNames = {
  main: "Main Administrator",
  registration: "Registration Centre",
  event: "Event Organiser",
  checkpoint: "Checkpoint Assessor"
};

// ========================================
// MAIN SHELL
// ========================================

// Account avatar: use the assigned MongoDB image for every account.
// Fall back to the school logo, then the default icon if it cannot load.
function AccountAvatar({ user, size }) {
  const [failedUrls, setFailedUrls] = useState([]);
  const defaultUrl = "/school-logo.png";
  const assignedUrl = typeof user?.avatarUrl === "string"
    ? user.avatarUrl.trim()
    : "";
  const validUrl = /^\/[A-Za-z0-9_-]+\.(png|jpe?g|webp|gif|svg)$/i.test(assignedUrl);
  const url = [...new Set([validUrl ? assignedUrl : defaultUrl, defaultUrl])]
    .find(candidate => !failedUrls.includes(candidate));

  return url ? (
    <img
      key={url}
      src={url}
      alt=""
      className="h-full w-full rounded-[inherit] object-contain"
      onError={() => setFailedUrls(previous => [...previous, url])}
    />
  ) : (
    <UserRound size={size} />
  );
}

export default function Shell({ children, admin = false }) {
  const { user, logout } = useAuth();
  const location = useLocation();

  const [open, setOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  const hasNotifications = unreadCount > 0;

  const isAdmin = user?.role === "admin";

  const isMainAdmin =
    isAdmin && user.adminType === "main";

  const canManageQR =
    isAdmin &&
    ["main", "registration"].includes(user.adminType);

  const canAccessHike =
    isAdmin &&
    ["main", "checkpoint"].includes(user.adminType);

  const canAccessChat =
    isAdmin &&
    ["main", "registration", "event", "checkpoint"]
      .includes(user.adminType);

  const userDashboard =
    isAdmin
      ? dashboardPaths[user.adminType] || "/admin"
      : "/portal";

  const roleName =
    isAdmin
      ? departmentNames[user.adminType] || "Administrator"
      : "School Account";

  // ========================================
  // NOTIFICATION UPDATES
  // ========================================

  useEffect(() => {
    if (!user) {
      setUnreadCount(0);
      return;
    }

    let active = true;
    let fetching = false;

    const loadNotifications = async () => {
      if (
        !active ||
        fetching ||
        !navigator.onLine
      ) return;

      fetching = true;

      try {
        const { data } = await api.get(
          "/notifications/me"
        );

        if (active) {
          setUnreadCount(
            Math.max(
              0,
              Number(data.unreadCount) || 0
            )
          );
        }
      } catch {
        // Preserve previous notification count.
      } finally {
        fetching = false;
      }
    };

    loadNotifications();

    const interval = setInterval(() => {
      if (!document.hidden) {
        loadNotifications();
      }
    }, 15000);

    window.addEventListener(
      "focus",
      loadNotifications
    );

    window.addEventListener(
      "online",
      loadNotifications
    );

    return () => {
      active = false;

      clearInterval(interval);

      window.removeEventListener(
        "focus",
        loadNotifications
      );

      window.removeEventListener(
        "online",
        loadNotifications
      );
    };

  }, [user, location.pathname]);

  // ========================================
  // CLOSE MENUS ON PAGE CHANGE
  // ========================================

  useEffect(() => {
    setOpen(false);
    setAccountOpen(false);
  }, [location.pathname]);

  // ========================================
  // ESCAPE KEY AND SCROLL LOCK
  // ========================================

  useEffect(() => {
    const handleKeyDown = event => {
      if (event.key === "Escape") {
        setOpen(false);
        setAccountOpen(false);
      }
    };

    window.addEventListener(
      "keydown",
      handleKeyDown
    );

    const previousOverflow =
      document.body.style.overflow;

    if (open) {
      document.body.style.overflow = "hidden";
    }

    return () => {
      window.removeEventListener(
        "keydown",
        handleKeyDown
      );

      document.body.style.overflow =
        previousOverflow;
    };

  }, [open]);

  // ========================================
  // DESKTOP ACCOUNT MENU
  // ========================================

  useEffect(() => {
    const media = window.matchMedia(
      "(min-width: 1536px)"
    );

    const handleResize = () => {
      if (!media.matches) {
        setAccountOpen(false);
      }
    };

    media.addEventListener(
      "change",
      handleResize
    );

    return () => {
      media.removeEventListener(
        "change",
        handleResize
      );
    };

  }, []);

  // ========================================
  // MENU CONTROLS
  // ========================================

  const close = () => {
    setOpen(false);
    setAccountOpen(false);
  };

  const handleLogout = () => {
    logout();
    setUnreadCount(0);
    close();
  };

  // ========================================
  // NAVIGATION ITEMS
  // ========================================

  const navItems = [
    {
      title: "Home",
      path: "/",
      icon: Home
    }
  ];

  if (isAdmin) {
    navItems.push({
      title: "Dashboard",
      path: userDashboard,
      icon: LayoutDashboard
    });

    // ADMIN CHAT

    if (canAccessChat) {
      navItems.push({
        title: "Admin Chat",
        path: "/admin/chat",
        icon: AdminChatIcon
      });
    }

    // HIKE SCANNER AND EMERGENCY SOS

    if (canAccessHike) {
      navItems.push({
        title: "Hike Scanner",
        path: "/admin/hike",
        icon: ScanLine
      });

      navItems.push({
        title: "Emergency SOS",
        path: "/admin/emergency",
        icon: AlertTriangle,
        emergency: true
      });
    }

    // MAIN ADMINISTRATOR ONLY

    if (isMainAdmin) {
      navItems.push({
        title: "Activity Logs",
        path: "/admin/activity-centre",
        icon: ActivityIcon
      });

      navItems.push({
        title: "Admin Accounts",
        path: "/admin/accounts",
        icon: Settings
      });

      navItems.push({
        title: "Command Centre",
        path: "/admin/command",
        icon: Radio
      });

      navItems.push({
        title: "Hike Route Map",
        path: "/admin/hike-map",
        icon: HikeMapIcon
      });

      navItems.push({
        title: "Certificate Studio",
        path: "/admin/certificate-studio",
        icon: CertificateIcon
      });

      navItems.push({
        title: "Presentation Mode",
        path: "/admin/event-presentation",
        icon: PresentationIcon
      });
    }

    // QR PASS MANAGEMENT

    if (canManageQR) {
      navItems.push({
        title: "QR Passes",
        path: "/admin/qr",
        icon: QrCode
      });
    }

  } else if (user) {
    navItems.push({
      title: "Profile",
      path: "/profile",
      icon: UserRound
    });
  }

  // ========================================
  // SHARED NOTIFICATIONS
  // ========================================

  if (user) {
    navItems.push({
      title: "Notifications",
      path: "/notifications",
      icon: Bell,
      notification: true
    });
  }

  // ========================================
  // PHASE 2 NAVIGATION
  // ========================================

  if (user && (!isAdmin || ["main", "registration"].includes(user.adminType))) {
    navItems.push({
      title: "Registration Checklist",
      path: "/registration-checklist",
      icon: Phase2CheckIcon
    });

    navItems.push({
      title: "Registration Pack",
      path: "/registration-pack",
      icon: Phase2PrintIcon
    });
  }

  if (user) {
    navItems.push({
      title: "Event Schedule",
      path: "/event-schedule",
      icon: Phase2CalendarIcon
    });
  }

  if (isAdmin) {
    navItems.push({
      title: "Staff Duty Roster",
      path: "/admin/duty-roster",
      icon: Phase2RosterIcon
    });
  }

  if (isMainAdmin) {
    navItems.push({
      title: "Event Settings",
      path: "/admin/event-settings",
      icon: Settings
    });
  }

  // ========================================
  // ANIMATED NOTIFICATION COUNTER
  // ========================================

  const renderCounter = () => {
    if (!hasNotifications) return null;

    return (
      <span className="relative flex h-5 min-w-5 shrink-0 items-center justify-center">

        <span
          aria-hidden="true"
          className="absolute inset-0 animate-ping rounded-full bg-scout-accent opacity-60 motion-reduce:animate-none"
        />

        <span className="relative flex h-5 min-w-5 items-center justify-center rounded-full bg-scout-accent px-1 text-[10px] font-bold text-scout-primary">
          {unreadCount > 99 ? "99+" : unreadCount}
        </span>

      </span>
    );
  };

  // ========================================
  // NAVIGATION LINK
  // ========================================

  const renderNavLink = (item, mobile = false) => {
    const Icon = item.icon;

    const active =
      location.pathname === item.path;

    const unread =
      item.notification && hasNotifications;

    return (
      <Link
        key={item.path}
        to={item.path}
        onClick={close}
        aria-current={active ? "page" : undefined}
        className={`
          relative flex shrink-0 items-center gap-2.5
          whitespace-nowrap rounded-xl
          text-sm font-medium
          transition-all duration-200

          ${
            mobile
              ? "w-full px-4 py-3.5"
              : "px-3 py-2.5"
          }

          ${
            active
              ? "bg-scout-accent/15 text-scout-accent ring-1 ring-scout-accent/20"
              : unread
                ? "bg-scout-accent/10 text-scout-accent"
                : item.emergency
                  ? "bg-red-500/15 text-red-300 ring-1 ring-red-400/20 hover:bg-red-500/25 hover:text-red-100"
                  : "text-[#d7cdbd] hover:bg-white/10 hover:text-white"
          }
        `}
      >

        <Icon
          size={18}
          className={`
            shrink-0
            ${
              unread
                ? "animate-pulse motion-reduce:animate-none"
                : ""
            }
          `}
        />

        <span>{item.title}</span>

        {item.notification && renderCounter()}

      </Link>
    );
  };

  // ========================================
  // MAIN LAYOUT
  // ========================================

  return (
    <div className="flex min-h-screen flex-col bg-scout-background">

      {/* HEADER */}

      <header className="sticky top-0 z-40 w-full border-b border-white/10 bg-scout-primary shadow-sm">

        <div className="relative mx-auto flex min-h-[76px] w-full max-w-[1920px] items-center justify-between gap-2 px-3 sm:gap-4 sm:px-6 2xl:px-8">

          {/* SCHOOL LOGO */}

          <div className="min-w-0 shrink">
            <SchoolLogo />
          </div>

          {/* LANGUAGE SWITCH */}
          <div className="ml-auto shrink-0 2xl:absolute 2xl:left-1/2 2xl:ml-0 2xl:-translate-x-1/2">
            <LanguageButton />
          </div>

          {/* DESKTOP ACCOUNT SECTION */}

          <div className="ml-auto hidden shrink-0 items-center gap-3 2xl:flex">

            {user ? (
              <div className="relative">

                {/* ACCOUNT BUTTON */}

                <button
                  type="button"
                  onClick={() =>
                    setAccountOpen(current => !current)
                  }
                  aria-expanded={accountOpen}
                  aria-label="Open account menu"
                  className="flex cursor-pointer items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-3 py-2 transition-all hover:bg-white/10"
                >

                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-scout-accent/15 text-scout-accent">
                    <AccountAvatar key={`${user.id ?? user._id ?? user.name}:${user.avatarUrl || ""}`} user={user} size={19} />
                  </div>

                  <div className="max-w-[150px] text-left">

                    <p translate="no" className="truncate text-xs font-bold text-white">
                      {user.name}
                    </p>

                    <p className="mt-0.5 truncate text-[10px] text-white/50">
                      {roleName}
                    </p>

                  </div>

                  <ChevronDown
                    size={15}
                    className={`
                      text-white/50 transition-transform
                      ${accountOpen ? "rotate-180" : ""}
                    `}
                  />

                </button>

                {/* ACCOUNT DROPDOWN */}

                {accountOpen && (
                  <>

                    <button
                      type="button"
                      aria-label="Close account menu"
                      className="fixed inset-0 z-40 cursor-default"
                      onClick={() => setAccountOpen(false)}
                    />

                    <div className="absolute right-0 top-full z-50 mt-3 w-64 overflow-hidden rounded-2xl border border-scout-border bg-white shadow-xl">

                      <div className="border-b border-scout-border/50 bg-scout-surface p-4">

                        <p translate="no" className="truncate text-sm font-bold text-scout-primary">
                          {user.name}
                        </p>

                        <p className="mt-1 text-xs text-scout-muted">
                          {roleName}
                        </p>

                      </div>

                      <div className="space-y-1 p-2">

                        <Link
                          to={userDashboard}
                          onClick={close}
                          className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm text-scout-secondary hover:bg-scout-surface"
                        >
                          <LayoutDashboard size={17} />
                          Dashboard
                        </Link>

                        {/* ADMIN CHAT SHORTCUT */}

                        {canAccessChat && (
                          <Link
                            to="/admin/chat"
                            onClick={close}
                            className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm text-scout-secondary hover:bg-scout-surface"
                          >
                            <AdminChatIcon size={17} />
                            Admin Chat
                          </Link>
                        )}

                        {/* QR MANAGEMENT SHORTCUT */}

                        {canManageQR && (
                          <Link
                            to="/admin/qr"
                            onClick={close}
                            className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm text-scout-secondary hover:bg-scout-surface"
                          >
                            <QrCode size={17} />
                            QR Pass Management
                          </Link>
                        )}

                        {/* SIGN OUT */}

                        <button
                          type="button"
                          onClick={handleLogout}
                          className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium text-red-600 hover:bg-red-50"
                        >
                          <LogOut size={17} />
                          Sign out
                        </button>

                      </div>

                    </div>

                  </>
                )}

              </div>

            ) : (
              <>

                <Link
                  to="/login"
                  className="rounded-lg px-4 py-2.5 text-sm font-medium text-scout-surface hover:bg-white/10"
                >
                  Sign in
                </Link>

                <Link
                  to="/register"
                  className="flex items-center gap-2 rounded-xl bg-scout-accent px-4 py-3 text-sm font-bold text-scout-primary transition-colors hover:bg-[#e8b83b]"
                >
                  Create account
                  <ArrowRight size={16} />
                </Link>

              </>
            )}

          </div>

          {/* ========================================
              HAMBURGER MENU — ALL SCREEN SIZES
          ======================================== */}

          <button
            type="button"
            onClick={() => {
              setAccountOpen(false);
              setOpen(current => !current);
            }}
            aria-label="Open navigation"
            aria-expanded={open}
            aria-controls="mobile-sidebar"
            className="relative flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-white/10 bg-white/5 text-white transition-colors hover:bg-white/10"
          >

            <Menu size={23} />

            {user && hasNotifications && (
              <span className="absolute -right-1 -top-1 flex h-3 w-3">

                <span className="absolute inset-0 animate-ping rounded-full bg-scout-accent opacity-70 motion-reduce:animate-none" />

                <span className="relative h-3 w-3 rounded-full bg-scout-accent" />

              </span>
            )}

          </button>

        </div>

      </header>

      {/* GLOBAL EMERGENCY ALERT */}

      {isMainAdmin && <EmergencyAlert />}

      {/* NAVIGATION OVERLAY */}

      <button
        type="button"
        aria-label="Close navigation"
        onClick={close}
        tabIndex={open ? 0 : -1}
        className={`
          fixed inset-0 z-50 bg-black/60
          backdrop-blur-sm
          transition-opacity duration-300

          ${
            open
              ? "visible opacity-100"
              : "invisible pointer-events-none opacity-0"
          }
        `}
      />

      {/* ========================================
          RESPONSIVE NAVIGATION SIDEBAR
      ======================================== */}

      <aside
        id="mobile-sidebar"
        aria-label="Main navigation"
        aria-hidden={!open}
        className={`
          fixed bottom-0 right-0 top-0 z-[60]
          flex w-[320px] max-w-[88vw]
          flex-col overflow-y-auto
          border-l border-white/10
          bg-scout-primary shadow-2xl
          transition-all duration-300 ease-in-out
          motion-reduce:transition-none

          ${
            open
              ? "visible translate-x-0"
              : "invisible translate-x-full"
          }
        `}
      >

        {/* SIDEBAR HEADER */}

        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-white/10 p-5">

          <div>

            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-scout-accent">
              Scout Hike Programme
            </p>

            <h2 className="mt-1 text-lg font-bold text-white">
              G.L.G.M.C.T
            </h2>

          </div>

          <button
            type="button"
            onClick={close}
            aria-label="Close sidebar"
            className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-white/5 text-white transition-colors hover:bg-white/10"
          >
            <X size={22} />
          </button>

        </div>

        {/* SIDEBAR ACCOUNT CARD */}

        {user && (
          <div className="mx-4 mt-5 flex shrink-0 items-center gap-3 rounded-2xl border border-white/10 bg-white/5 p-4">

            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-scout-accent/15 text-scout-accent">
              <AccountAvatar key={`${user.id ?? user._id ?? user.name}:${user.avatarUrl || ""}`} user={user} size={24} />
            </div>

            <div className="min-w-0">

              <p translate="no" className="truncate text-sm font-bold text-white">
                {user.name}
              </p>

              <p className="mt-1 text-xs text-white/50">
                {roleName}
              </p>

            </div>

          </div>
        )}

        {/* SIDEBAR NAVIGATION */}

        <nav className="flex flex-1 flex-col gap-2 p-4">

          <p className="mb-2 mt-3 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-white/35">
            Navigation
          </p>

          {navItems.map(item =>
            renderNavLink(item, true)
          )}

          {!user && (
            <>

              <Link
                to="/login"
                onClick={close}
                className="flex items-center gap-3 rounded-xl px-4 py-3.5 text-sm text-white hover:bg-white/10"
              >
                <ShieldCheck size={18} />
                Sign in
              </Link>

              <Link
                to="/register"
                onClick={close}
                className="mt-3 flex items-center justify-center gap-2 rounded-xl bg-scout-accent px-4 py-3.5 text-sm font-bold text-scout-primary"
              >
                Create account
                <ArrowRight size={17} />
              </Link>

            </>
          )}

        </nav>

        {/* SIDEBAR FOOTER */}

        <div className="mt-auto shrink-0 border-t border-white/10 p-4">

          {user && (
            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full cursor-pointer items-center gap-3 rounded-xl border border-red-400/10 bg-red-500/10 px-4 py-3.5 text-sm font-semibold text-red-300 transition-colors hover:bg-red-500/20"
            >
              <LogOut size={18} />
              Sign out
            </button>
          )}

          <p className="mt-5 text-center text-[10px] tracking-wide text-white/30">
            G.L.G.M.C.T · 2027
          </p>

        </div>

      </aside>

      {/* ========================================
          PAGE CONTENT
      ======================================== */}

      {children}

      {/* ========================================
          FOOTER WITH DEVELOPER CREDIT
      ======================================== */}

      <footer className="mt-auto border-t border-scout-border px-[5%] py-6">

        <div className="mx-auto flex max-w-[1920px] flex-col items-center justify-between gap-6 md:flex-row">

          {/* COPYRIGHT INFORMATION */}

          <div className="text-center md:text-left">

            <p className="text-xs font-semibold text-scout-primary">
              © 2027 ST. Servatius College · Scout Hike Programme
            </p>

            <p className="mt-1 text-[11px] text-scout-muted">
              Explore with purpose. Return with stories.
            </p>

          </div>

          {/* WEBSITE DEVELOPER CREDIT */}

          <div className="flex min-w-0 items-center gap-3">

            {/* DEVELOPER ICON */}

            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-scout-primary text-scout-accent">

              <CodeXml size={24} aria-hidden="true" />

            </div>

            {/* DEVELOPER INFORMATION */}

            <div className="min-w-0">

              <p className="text-[10px] font-bold uppercase tracking-widest text-scout-muted">
                Designed &amp; Developed by
              </p>

              <p className="mt-1 text-sm font-bold text-scout-primary">
                Yonal Manmitha Abeysinghe
              </p>

              <p className="mt-1 text-xs font-medium text-scout-golden">
                {isAdmin
                  ? "Grade 9-E · Student Developer"
                  : "Student Developer"}
              </p>

            </div>

          </div>

        </div>

      </footer>

    </div>
  );
}
