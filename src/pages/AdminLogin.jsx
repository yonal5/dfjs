import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  Compass,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  ClipboardList,
  CalendarDays,
  MapPinCheck,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  LoaderCircle,
  AlertCircle,
  Home
} from "lucide-react";

import { useAuth } from "../auth";
import Shell from "../components/Shell";

const departments = {
  main: {
    title: "Main Administrator",
    subtitle: "Complete system management and control.",
    icon: ShieldCheck,
    destination: "/admin"
  },

  registration: {
    title: "Registration Centre",
    subtitle: "Manage schools, scouts and registrations.",
    icon: ClipboardList,
    destination: "/admin/registration"
  },

  event: {
    title: "Event Organiser",
    subtitle: "Manage Scout Hike events and participants.",
    icon: CalendarDays,
    destination: "/admin/events"
  },

  checkpoint: {
    title: "Checkpoint Assessor",
    subtitle: "Manage checkpoint assessments and scores.",
    icon: MapPinCheck,
    destination: "/admin/checkpoints"
  }
};

export default function AdminLogin({ adminType }) {
  const { loginAdmin } = useAuth();
  const navigate = useNavigate();

  const department = departments[adminType];

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  // LOGIN FUNCTION
  const submit = async event => {
    event.preventDefault();

    if (busy || !department) return;

    setBusy(true);
    setError("");

    try {
      await loginAdmin(
        adminType,
        email.trim(),
        password
      );

      navigate(department.destination, {
        replace: true
      });

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to sign in. Please check your credentials."
      );
    } finally {
      setBusy(false);
    }
  };

  // INVALID DEPARTMENT
  if (!department) {
    return (
      <Shell>
        <main className="flex flex-1 items-center justify-center px-5 py-20">

          <div className="w-full max-w-md rounded-2xl border border-scout-border bg-white p-8 text-center shadow-sm">

            <AlertCircle
              size={40}
              className="mx-auto mb-4 text-red-500"
            />

            <h1 className="text-xl font-bold text-scout-primary">
              Invalid administrator department
            </h1>

            <p className="mt-3 text-sm text-scout-muted">
              Please select a valid administrator department.
            </p>

            <Link
              to="/admin/access"
              className="mt-6 inline-flex items-center gap-2 rounded-lg bg-scout-primary px-5 py-3 text-sm font-semibold text-white"
            >
              <ArrowLeft size={16} />
              Return to admin access
            </Link>

          </div>

        </main>
      </Shell>
    );
  }

  const Icon = department.icon;

  return (
    <Shell>

      <main className="flex w-full flex-1 items-center justify-center bg-scout-background px-4 py-10 sm:px-8 sm:py-16 lg:py-20">

        {/* MAIN LOGIN CONTAINER */}

        <div className="mx-auto grid w-full max-w-[1050px] grid-cols-1 overflow-hidden rounded-3xl border border-scout-border bg-white shadow-xl lg:grid-cols-[0.95fr_1.05fr]">

          {/* LEFT BRANDING PANEL */}

          <aside className="relative flex min-h-[280px] flex-col justify-between overflow-hidden bg-scout-primary p-8 text-white sm:p-10 lg:min-h-[570px] lg:p-12">

            {/* BACKGROUND DECORATION */}

            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-28 -top-28 h-80 w-80 rounded-full border border-white/10"
            />

            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full border border-white/10"
            />

            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-28 -left-28 h-96 w-96 rounded-full border border-white/10"
            />

            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-16 -left-16 h-72 w-72 rounded-full border border-white/10"
            />

            {/* TOP CONTENT */}

            <div className="relative z-10">

              <div className="mb-8 flex h-14 w-14 items-center justify-center rounded-2xl border border-scout-accent/30 bg-scout-accent/10 text-scout-accent">

                <Compass size={30} />

              </div>

              <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-scout-accent">
                Scout Hike Administration
              </span>

              <h1 className="mt-5 font-serif text-5xl font-semibold leading-[1.1] sm:text-6xl">

                Admin

                <span className="block italic text-scout-accent">
                  access.
                </span>

              </h1>

              <p className="mt-6 max-w-xs text-sm leading-7 text-white/60">
                Secure access for authorised Scout Hike
                programme administrators.
              </p>

            </div>

            {/* BOTTOM CONTENT */}

            <div className="relative z-10 mt-10">

              <div className="mb-6 h-px w-full bg-white/10" />

              <div className="flex items-center gap-3">

                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-scout-accent">

                  <ShieldCheck size={20} />

                </div>

                <div>

                  <p className="text-xs font-semibold text-white">
                    Protected administration portal
                  </p>

                  <p className="mt-1 text-[11px] text-white/50">
                    Authorised personnel only
                  </p>

                </div>

              </div>

              <div className="mt-8 flex items-center justify-between">

                <span className="text-xs font-bold tracking-[0.2em] text-scout-accent">
                  G.L.G.M.C.T
                </span>

                <Compass
                  size={22}
                  className="text-white/30"
                />

              </div>

            </div>

          </aside>

          {/* RIGHT LOGIN PANEL */}

          <section className="flex flex-col justify-center bg-white p-6 sm:p-10 lg:p-12">

            <div className="mx-auto w-full max-w-[420px]">

              {/* BACK BUTTON */}

              <Link
                to="/admin/access"
                className="mb-8 inline-flex items-center gap-2 text-xs font-semibold text-scout-muted transition-colors hover:text-scout-primary"
              >

                <ArrowLeft size={15} />
                All administrator departments

              </Link>

              {/* DEPARTMENT ICON */}

              <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-scout-accent/20 bg-scout-accent/10 text-scout-primary">

                <Icon size={28} />

              </div>

              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-scout-muted">
                Administrator Login
              </span>

              <h2 className="mt-2 text-2xl font-bold leading-tight text-scout-primary sm:text-3xl">

                {department.title}

              </h2>

              <p className="mt-3 text-sm leading-6 text-scout-muted">

                {department.subtitle}

              </p>

              {/* LOGIN FORM */}

              <form
                onSubmit={submit}
                className="mt-8 space-y-5"
              >

                {/* EMAIL FIELD */}

                <div className="space-y-2">

                  <label
                    htmlFor="admin-email"
                    className="block text-sm font-semibold text-scout-secondary"
                  >

                    Department email

                  </label>

                  <div className="flex items-center gap-3 rounded-xl border border-scout-border bg-scout-surface/40 px-4 transition-all focus-within:border-scout-accent focus-within:ring-2 focus-within:ring-scout-accent/20">

                    <Mail
                      size={18}
                      className="shrink-0 text-scout-muted"
                    />

                    <input
                      id="admin-email"
                      type="email"
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      placeholder="Enter department email"
                      autoComplete="username"
                      required
                      disabled={busy}
                      className="h-13 w-full min-w-0 border-0 bg-transparent text-sm text-scout-primary outline-none placeholder:text-scout-muted/70 disabled:opacity-60"
                    />

                  </div>

                </div>

                {/* PASSWORD FIELD */}

                <div className="space-y-2">

                  <label
                    htmlFor="admin-password"
                    className="block text-sm font-semibold text-scout-secondary"
                  >

                    Password

                  </label>

                  <div className="flex items-center gap-3 rounded-xl border border-scout-border bg-scout-surface/40 px-4 transition-all focus-within:border-scout-accent focus-within:ring-2 focus-within:ring-scout-accent/20">

                    <LockKeyhole
                      size={18}
                      className="shrink-0 text-scout-muted"
                    />

                    <input
                      id="admin-password"
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      placeholder="Enter password"
                      autoComplete="current-password"
                      required
                      disabled={busy}
                      className="h-13 w-full min-w-0 border-0 bg-transparent text-sm text-scout-primary outline-none placeholder:text-scout-muted/70 disabled:opacity-60"
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setShowPassword(current => !current)
                      }
                      aria-label={
                        showPassword
                          ? "Hide password"
                          : "Show password"
                      }
                      aria-pressed={showPassword}
                      className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg text-scout-muted transition-colors hover:bg-scout-border/30 hover:text-scout-primary"
                    >

                      {showPassword ? (
                        <EyeOff size={18} />
                      ) : (
                        <Eye size={18} />
                      )}

                    </button>

                  </div>

                </div>

                {/* ERROR MESSAGE */}

                {error && (

                  <div
                    role="alert"
                    className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm leading-5 text-red-700"
                  >

                    <AlertCircle
                      size={19}
                      className="mt-0.5 shrink-0"
                    />

                    <span>{error}</span>

                  </div>

                )}

                {/* LOGIN BUTTON */}

                <button
                  type="submit"
                  disabled={busy}
                  className="group flex min-h-13 w-full cursor-pointer items-center justify-center gap-3 rounded-xl bg-scout-primary px-5 py-4 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#303d2e] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
                >

                  {busy ? (

                    <>

                      <LoaderCircle
                        size={19}
                        className="animate-spin text-scout-accent"
                      />

                      Signing in...

                    </>

                  ) : (

                    <>

                      Access Dashboard

                      <ArrowRight
                        size={18}
                        className="text-scout-accent transition-transform group-hover:translate-x-1"
                      />

                    </>

                  )}

                </button>

              </form>

              {/* SECURITY NOTICE */}

              <div className="mt-6 flex items-center justify-center gap-2">

                <LockKeyhole
                  size={13}
                  className="text-scout-muted"
                />

                <span className="text-[11px] text-scout-muted">

                  Restricted administrator access

                </span>

              </div>

              {/* DIVIDER */}

              <div className="my-7 h-px w-full bg-scout-border/60" />

              {/* HOME BUTTON */}

              <Link
                to="/"
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-scout-border px-4 py-3 text-sm font-medium text-scout-secondary transition-colors hover:bg-scout-surface"
              >

                <Home size={16} />

                Back to homepage

              </Link>

            </div>

          </section>

        </div>

      </main>

    </Shell>
  );
}
