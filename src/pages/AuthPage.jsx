import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Compass, ArrowRight } from "lucide-react";
import { useAuth } from "../auth";
import Shell from "../components/Shell";

export default function AuthPage({ mode }) {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const isRegister = mode === "register";
  const [form, setForm] = useState({ schoolName: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async event => {
    event.preventDefault();
    if (busy) return;
    setError("");

    if (isRegister && new TextEncoder().encode(form.password).length > 72) {
      setError("Password must not exceed 72 bytes.");
      return;
    }

    setBusy(true);
    try {
      const user = isRegister
        ? await register(form.schoolName.trim(), form.email.trim(), form.password)
        : await login(form.email.trim(), form.password);
      const adminRoutes = {
        main: "/admin",
        registration: "/admin/registration",
        event: "/admin/events",
        checkpoint: "/admin/checkpoints"
      };
      navigate(user.role === "admin" ? (adminRoutes[user.adminType] || "/admin/access") : "/portal", { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || (err.response ? "Something went wrong. Please try again." : "Unable to connect. Check your internet connection and try again."));
    } finally {
      setBusy(false);
    }
  };

  const inputClass = "w-full rounded-sm border border-scout-border bg-scout-surface px-3.5 py-3 text-[13px] outline-none focus:border-scout-accent focus:ring-2 focus:ring-scout-accent/20";

  return (
    <Shell>
      <main className="grid min-h-[680px] grid-cols-2 items-center gap-[8%] px-[10%] py-[65px] max-lg:grid-cols-1 max-lg:px-[6%] max-lg:py-10">
        <div className="relative min-h-[490px] overflow-hidden bg-scout-primary px-11 py-14 text-scout-surface max-lg:min-h-[250px] max-lg:px-6 max-lg:py-8">
          <span className="flex items-center gap-2 text-[10px] font-bold tracking-[2.5px] text-scout-accent"><Compass size={14} /> YOUR NEXT CHAPTER</span>
          <h1 className="my-6 whitespace-pre-line font-serif text-[57px] leading-none max-lg:text-[43px]">
            {mode === "register" ? <>Start your<br /><em className="text-scout-accent">adventure.</em></> : <>Welcome<br /><em className="text-scout-accent">back.</em></>}
          </h1>
          <p className="max-w-[300px] text-sm leading-[1.8] text-[#d7cdbd]">
            {mode === "register" ? "Create your school's Scout Hike account." : "Sign in to manage your school registration."}
          </p>
          <div className="absolute bottom-8 left-11 text-[9px] tracking-[3px] text-scout-accent max-lg:left-6">ST. Servatius College<span className="ml-2 text-[25px]">✳</span></div>
        </div>

        <div className="m-auto w-full max-w-[430px]">
          <span className="text-[10px] font-bold tracking-[2.5px] text-scout-golden">{mode === "register" ? "SCHOOL REGISTRATION" : "MEMBER ACCESS"}</span>
          <h2 className="mb-2 mt-3 font-serif text-[34px] font-medium">{mode === "register" ? "Register your school" : "Sign in"}</h2>

          <form className="grid gap-4" onSubmit={submit} aria-busy={busy}>
            {mode === "register" && (
              <label htmlFor="schoolName" className="grid gap-2 text-[11px] font-semibold text-scout-brown">
                School name
                <input id="schoolName" name="schoolName" autoComplete="organization" maxLength={100} className={inputClass} required value={form.schoolName} onChange={e => setForm({ ...form, schoolName: e.target.value })} placeholder="School name" />
              </label>
            )}

            <label htmlFor="email" className="grid gap-2 text-[11px] font-semibold text-scout-brown">
              Email address
              <input id="email" name="email" autoComplete="email" maxLength={254} className={inputClass} type="email" required value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="school@example.com" />
            </label>

            <label htmlFor="password" className="grid gap-2 text-[11px] font-semibold text-scout-brown">
              Password
              <input id="password" name="password" autoComplete={isRegister ? "new-password" : "current-password"} className={inputClass} type="password" minLength={isRegister ? 8 : undefined} required value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} placeholder={isRegister ? "At least 8 characters" : "Enter password"} />
            </label>

            {error && <div role="alert" className="my-3 bg-[#f7e5e1] px-3 py-2.5 text-xs text-[#963f36]">{error}</div>}

            <button type="submit" className="mt-2 inline-flex w-full items-center justify-center gap-3 rounded-sm bg-scout-accent px-5 py-4 text-sm font-semibold text-scout-secondary disabled:opacity-60" disabled={busy}>
              {busy ? "Please wait..." : mode === "register" ? "Register school" : "Sign in"}<ArrowRight size={16} />
            </button>
          </form>

          <p className="mt-6 text-xs text-scout-muted">
            {mode === "register" ? "Already registered?" : "New school?"}{" "}
            <Link className="font-bold text-scout-golden" to={mode === "register" ? "/login" : "/register"}>{mode === "register" ? "Sign in" : "Create account"}</Link>
          </p>
        </div>
      </main>
    </Shell>
  );
}

