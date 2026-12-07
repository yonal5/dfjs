import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Compass,
  ArrowRight,
  ShieldCheck,
  ClipboardList,
  CalendarDays,
  MapPinCheck
} from "lucide-react";

import { useAuth } from "../auth";
import Shell from "../components/Shell";

const departments = {
  main: {
    title: "Main Administrator",
    subtitle: "Complete system management and control.",
    icon: ShieldCheck
  },

  registration: {
    title: "Registration Centre",
    subtitle: "Manage schools, scouts and registrations.",
    icon: ClipboardList
  },

  event: {
    title: "Event Organiser",
    subtitle: "Manage Scout Hike events and participants.",
    icon: CalendarDays
  },

  checkpoint: {
    title: "Checkpoint Assessor",
    subtitle: "Manage checkpoint assessments and scores.",
    icon: MapPinCheck
  }
};

export default function AdminLogin({ adminType }) {
  const { loginAdmin } = useAuth();
  const navigate = useNavigate();

  const department = departments[adminType];
  const Icon = department?.icon || ShieldCheck;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async event => {
    event.preventDefault();

    setBusy(true);
    setError("");

    try {
      const user = await loginAdmin(
        adminType,
        email,
        password
      );

      const destinations = {
        main: "/admin",
        registration: "/admin/registration",
        event: "/admin/events",
        checkpoint: "/admin/checkpoints"
      };

      navigate(destinations[user.adminType] || "/");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to sign in. Please check your credentials."
      );
    } finally {
      setBusy(false);
    }
  };

  if (!department) {
    return <div>Invalid administrator department.</div>;
  }

  return (
    <Shell>
      <main className="auth-wrap">
        <div className="auth-aside">
          <span className="eyebrow">
            <Compass size={14} />
            SCOUT HIKE ADMINISTRATION
          </span>

          <h1>
            Admin<br />
            <em>access.</em>
          </h1>

          <p>
            Secure access for authorised Scout Hike programme
            administrators.
          </p>

          <div className="contour">
            G.L.G.M.C.T <span>✳</span>
          </div>
        </div>

        <div className="auth-card">
          <span className="eyebrow dark">
            ADMINISTRATOR LOGIN
          </span>

          <div style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            margin: "15px 0 20px"
          }}>
            <div style={{
              width: 48,
              height: 48,
              borderRadius: 14,
              background: "#D9A62122",
              display: "grid",
              placeItems: "center"
            }}>
              <Icon size={25} />
            </div>

            <div>
              <h2 style={{ margin: 0 }}>
                {department.title}
              </h2>
              <p style={{ margin: "5px 0 0", fontSize: 13 }}>
                {department.subtitle}
              </p>
            </div>
          </div>

          <form onSubmit={submit}>
            <label>
              Department email
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="Enter department email"
                autoComplete="username"
                required
              />
            </label>

            <label>
              Password
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Enter password"
                autoComplete="current-password"
                required
              />
            </label>

            {error && (
              <div className="error">{error}</div>
            )}

            <button
              className="button button-green full"
              disabled={busy}
            >
              {busy ? "Signing in..." : "Access Dashboard"}
              <ArrowRight size={16} />
            </button>
          </form>

          <p className="auth-switch">
            <Link to="/">Back to homepage</Link>
          </p>
        </div>
      </main>
    </Shell>
  );
}