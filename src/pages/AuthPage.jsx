
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Compass, ArrowRight } from "lucide-react";
import { useAuth } from "../auth";
import Shell from "../components/Shell";

export default function AuthPage({ mode }) {
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    schoolName: "",
    email: "",
    password: ""
  });

  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async event => {
    event.preventDefault();
    setBusy(true);
    setError("");

    try {
      const user = mode === "register"
        ? await register(form.schoolName, form.email, form.password)
        : await login(form.email, form.password);

      navigate(user.role === "admin" ? "/admin" : "/portal");

    } catch (err) {
      setError(
        err.response?.data?.message || "Something went wrong."
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <Shell>
      <main className="auth-wrap">

        <div className="auth-aside">
          <span className="eyebrow">
            <Compass size={14} /> YOUR NEXT CHAPTER
          </span>

          <h1>
            {mode === "register"
              ? <>Start your<br /><em>adventure.</em></>
              : <>Welcome<br /><em>back.</em></>}
          </h1>

          <p>
            {mode === "register"
              ? "Create your school's Scout Hike account."
              : "Sign in to manage your school registration."}
          </p>

          <div className="contour">ST. Servatius College<span>✳</span></div>
        </div>

        <div className="auth-card">
          <span className="eyebrow dark">
            {mode === "register" ? "SCHOOL REGISTRATION" : "MEMBER ACCESS"}
          </span>

          <h2>
            {mode === "register" ? "Register your school" : "Sign in"}
          </h2>

          <form onSubmit={submit}>

            {mode === "register" && (
              <label>
                School name
                <input
                  required
                  value={form.schoolName}
                  onChange={e =>
                    setForm({ ...form, schoolName: e.target.value })
                  }
                  placeholder="School name"
                />
              </label>
            )}

            <label>
              Email address
              <input
                type="email"
                required
                value={form.email}
                onChange={e =>
                  setForm({ ...form, email: e.target.value })
                }
                placeholder="school@example.com"
              />
            </label>

            <label>
              Password
              <input
                type="password"
                minLength="8"
                required
                value={form.password}
                onChange={e =>
                  setForm({ ...form, password: e.target.value })
                }
                placeholder="At least 8 characters"
              />
            </label>

            {error && <div className="error">{error}</div>}

            <button className="button button-green full" disabled={busy}>
              {busy ? "Please wait..." :
                mode === "register" ? "Register school" : "Sign in"}
              <ArrowRight size={16} />
            </button>

          </form>

          <p className="auth-switch">
            {mode === "register" ? "Already registered?" : "New school?"}
            {" "}
            <Link to={mode === "register" ? "/login" : "/register"}>
              {mode === "register" ? "Sign in" : "Create account"}
            </Link>
          </p>
        </div>

      </main>
    </Shell>
  );
}
