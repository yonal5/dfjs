import { useEffect, useMemo, useRef, useState } from "react";
import { Radio, RefreshCw, Maximize, Minimize, AlertTriangle, Search, Clock, School, ScanLine, Trophy, WifiOff } from "lucide-react";
import { Link } from "react-router-dom";
import api from "../api";
import Shell from "../components/Shell";
import { useAuth } from "../auth";

const panel = "rounded-2xl border border-white/10 bg-white/5 p-5";
const button = "flex items-center justify-center gap-2 rounded-xl border border-white/15 px-4 py-3 text-sm font-bold hover:bg-white/10 disabled:opacity-40";
const field = "min-w-0 rounded-xl border border-white/15 bg-scout-primary px-3 py-3 text-sm text-white outline-none focus:border-scout-accent";
const date = value => value ? new Date(value).toLocaleString("en-LK", { timeZone: "Asia/Colombo" }) : "—";
const time = seconds => {
  if (seconds == null || !Number.isFinite(seconds)) return "—";
  const n = Math.max(0, Math.floor(seconds));
  return [Math.floor(n / 3600), Math.floor(n % 3600 / 60), n % 60].map(v => String(v).padStart(2, "0")).join(":");
};
const elapsed = (school, now) => school.status === "On trail" && school.startedAt ? (now - new Date(school.startedAt).getTime()) / 1000 : school.elapsedSeconds;
const isOverdue = (school, now, minutes) => {
  const last = school.lastScan?.scannedAt || school.startedAt;
  return school.status === "On trail" && !!last && now - new Date(last).getTime() >= minutes * 60000;
};

export default function CommandCentre() {
  const { user, offlineSession } = useAuth();
  const owner = String(user?._id || user?.id || "");
  const [snapshot, setSnapshot] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [refresh, setRefresh] = useState(0);
  const [online, setOnline] = useState(navigator.onLine);
  const [now, setNow] = useState(Date.now());
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [minutes, setMinutes] = useState(60);
  const [fullscreen, setFullscreen] = useState(false);
  const [displayError, setDisplayError] = useState("");
  const screen = useRef(null);

  useEffect(() => {
    const tick = setInterval(() => setNow(Date.now()), 1000);
    const connection = () => setOnline(navigator.onLine);
    const fs = () => setFullscreen(document.fullscreenElement === screen.current);
    window.addEventListener("online", connection);
    window.addEventListener("offline", connection);
    document.addEventListener("fullscreenchange", fs);
    return () => {
      clearInterval(tick);
      window.removeEventListener("online", connection);
      window.removeEventListener("offline", connection);
      document.removeEventListener("fullscreenchange", fs);
    };
  }, []);

  useEffect(() => {
    let active = true, running = false;
    const controller = new AbortController();
    setError("");
    if (!owner || user?.role !== "admin" || user?.adminType !== "main" || !online || offlineSession) {
      setLoading(false);
      return () => controller.abort();
    }
    const load = async () => {
      if (!active || running) return;
      running = true;
      setLoading(true);
      try {
        const config = { timeout: 15000, signal: controller.signal };
        const [a, b] = await Promise.all([api.get("/hike/tracking", config), api.get("/hike/checkpoints", config)]);
        if (!Array.isArray(a.data?.tracking) || !Array.isArray(b.data?.checkpoints)) throw new Error("Unexpected hike response.");
        if (active) {
          setSnapshot({ owner, schools: a.data.tracking, points: b.data.checkpoints.filter(p => p.isActive !== false), updated: Date.now() });
          setError("");
        }
      } catch (err) {
        if (active) {
          if ([401, 403].includes(err.response?.status)) setSnapshot(null);
          setError(err.response?.data?.message || err.message || "Cannot refresh tracking.");
        }
      } finally {
        running = false;
        if (active) setLoading(false);
      }
    };
    load();
    const timer = setInterval(() => { if (!document.hidden) load(); }, 15000);
    window.addEventListener("focus", load);
    return () => { active = false; controller.abort(); clearInterval(timer); window.removeEventListener("focus", load); };
  }, [owner, user?.role, user?.adminType, online, offlineSession, refresh]);

  const data = snapshot?.owner === owner ? snapshot : null;
  const schools = data?.schools || [];
  const points = data?.points || [];
  const stale = !data || !online || offlineSession || !!error || now - data.updated > 45000;
  const overdue = school => isOverdue(school, stale && data ? data.updated : now, minutes);
  const alerts = schools.filter(overdue);
  const filtered = schools.filter(s => `${s.schoolName || ""} ${s.district || ""}`.toLowerCase().includes(search.trim().toLowerCase()) && (filter === "All" || (filter === "Overdue" ? overdue(s) : s.status === filter)));
  const activity = useMemo(() => (data?.schools || []).flatMap(s => (s.records || []).map(r => ({ ...r, schoolName: s.schoolName, schoolId: s.schoolId }))).sort((a, b) => new Date(b.scannedAt) - new Date(a.scannedAt)).slice(0, 15), [data]);
  const toggleFullscreen = async () => {
    setDisplayError("");
    try {
      if (document.fullscreenElement === screen.current) await document.exitFullscreen();
      else if (screen.current?.requestFullscreen) await screen.current.requestFullscreen();
      else setDisplayError("Fullscreen is not supported on this browser.");
    } catch { setDisplayError("Fullscreen could not be started on this browser."); }
  };

  return <Shell admin><main ref={screen} className="min-h-screen overflow-y-auto bg-scout-primary px-4 py-6 text-white sm:px-8">
    <div className="mx-auto max-w-[1600px] space-y-5">
      <header className={`${panel} flex flex-wrap items-center justify-between gap-4`}>
        <div><p className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-scout-accent"><Radio size={19}/> GLGMCT · Event control</p><h1 className="mt-3 text-3xl font-bold sm:text-4xl">Live Event Command Centre</h1><p className="mt-2 text-sm text-white/60">Last successful update: {date(data?.updated)}</p></div>
        <div className="flex flex-wrap gap-2"><Link to="/admin/hike" className={button}><ScanLine size={17}/> Scanner</Link><button className={button} disabled={loading || !online || offlineSession} onClick={() => setRefresh(v => v + 1)}><RefreshCw size={17} className={loading ? "animate-spin" : ""}/> Refresh</button><button className={button} onClick={toggleFullscreen}>{fullscreen ? <Minimize size={17}/> : <Maximize size={17}/>} {fullscreen ? "Exit fullscreen" : "Fullscreen"}</button></div>
      </header>
      {displayError && <p className="text-sm text-amber-300">{displayError}</p>}
      <p role="status" className={`flex items-start gap-2 rounded-xl p-3 text-sm ${stale ? "bg-amber-500/15 text-amber-200" : "bg-green-500/10 text-green-200"}`}>{stale ? <><WifiOff size={18}/> {data ? "Stale data — last successful snapshot only. " : "No live tracking data yet. "}{error || (!online || offlineSession ? "Reconnect to refresh." : "Waiting for server update.")}</> : <><Radio size={18}/> Connected · refreshes every 15 seconds while visible.</>}</p>
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[["Tracked schools", schools.length, School], ["On trail", schools.filter(s => s.status === "On trail").length, ScanLine], ["Finished", schools.filter(s => s.status === "Finished").length, Trophy], ["Overdue", alerts.length, AlertTriangle]].map(([label, value, Icon]) => <article className={panel} key={label}><Icon size={23} className="text-scout-accent"/><p className="mt-3 text-3xl font-bold tabular-nums">{data ? value : "—"}</p><p className="mt-1 text-sm text-white/60">{label}</p></article>)}
      </section>
      <div className="grid gap-5 lg:grid-cols-2">
        <section className={panel}><h2 className="text-lg font-bold">Checkpoint progress</h2><p className="mt-1 text-xs text-white/60">Schools with recorded visits, out of tracked schools. Not a GPS location.</p>{points.length === 0 && <p className="mt-4 text-sm text-white/60">No checkpoint data available.</p>}{[...points].sort((a,b) => a.order-b.order).map(p => {
          const count = schools.filter(s => (s.records || []).some(r => String(r.checkpoint?._id) === String(p._id) && r.direction === (p.kind === "start" ? "departure" : "arrival"))).length;
          return <div className="mt-5" key={p._id}><div className="mb-2 flex justify-between gap-2 text-sm"><span>{p.name}</span><span className="text-scout-accent">{count}/{schools.length}</span></div><div className="h-2 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-scout-accent" style={{width: `${schools.length ? count / schools.length * 100 : 0}%`}}/></div></div>;
        })}</section>
        <section className={panel}><h2 className="flex items-center gap-2 text-lg font-bold"><AlertTriangle size={20} className="text-amber-300"/> Overdue warnings</h2><label className="mt-3 flex flex-wrap items-center gap-2 text-sm">Minutes since last scan <select className={field} value={minutes} onChange={e => setMinutes(Number(e.target.value))}>{[15,30,45,60,90,120].map(n => <option key={n} value={n}>{n} minutes</option>)}</select></label><p className="mt-3 text-xs text-white/60">Screen-only warnings. Offline scans may not have uploaded. Verify by contacting officers; this does not establish that a school is missing.</p>{!data ? <p className="mt-3 text-sm">Waiting for tracking data.</p> : alerts.length === 0 ? <p className="mt-3 text-sm text-white/70">No overdue schools in the current snapshot.</p> : alerts.map(s => <div key={s.schoolId} className="mt-3 rounded-xl bg-amber-500/10 p-3 text-amber-200"><p className="font-bold">{s.schoolName}</p><p className="text-xs">Last scan: {date(s.lastScan?.scannedAt || s.startedAt)} · {s.lastScan?.checkpoint?.name || "Start"}</p></div>)}</section>
      </div>
      <section className={panel}><h2 className="text-lg font-bold">School monitoring</h2><div className="my-4 flex flex-wrap gap-2"><div className="flex min-w-0 flex-1 items-center gap-2"><Search size={18}/><input className={`${field} w-full`} value={search} onChange={e => setSearch(e.target.value)} placeholder="Search schools or districts" aria-label="Search schools"/></div><select aria-label="Filter by status" className={field} value={filter} onChange={e => setFilter(e.target.value)}>{["All","Not started","On trail","Finished","Overdue"].map(s => <option key={s}>{s}</option>)}</select></div><div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">{filtered.map(s => <article key={s.schoolId} className="rounded-xl border border-white/10 bg-white/5 p-4"><h3 className="font-bold">{s.schoolName}</h3><p className="text-xs text-white/60">{s.district}</p><p className={`mt-2 text-sm font-semibold ${overdue(s) ? "text-amber-300" : s.status === "Finished" ? "text-green-300" : "text-scout-accent"}`}>{overdue(s) ? "On trail · overdue" : s.status}</p><p className="mt-2 flex items-center gap-2 text-2xl font-bold tabular-nums"><Clock size={20}/>{time(elapsed(s, stale ? data.updated : now))}</p><p className="mt-2 text-xs text-white/60">{s.completedCheckpoints}/{s.totalCheckpoints} intermediate checkpoints completed</p><p className="mt-2 text-xs">Last: {s.lastScan?.checkpoint?.name || "No scan"} · {s.lastScan?.direction || "—"}</p>{s.passActive === false && <p className="mt-2 text-xs text-red-300">QR pass revoked</p>}{s.needsTimeReview && <p className="mt-2 text-xs text-amber-300">Device time requires review</p>}</article>)}</div>{filtered.length === 0 && <p className="mt-3 text-sm text-white/60">{data ? "No matching tracked schools." : "Tracking data unavailable."}</p>}</section>
      <section className={panel}><h2 className="text-lg font-bold">Recent scan activity</h2>{activity.length === 0 && <p className="mt-3 text-sm text-white/60">No scan history available.</p>}{activity.map((r,i) => <div key={r._id || `${r.schoolId}-${i}`} className="mt-3 flex items-start gap-3 border-t border-white/10 pt-3"><ScanLine size={19} className="shrink-0 text-scout-accent"/><div><p className="text-sm font-semibold">{r.schoolName} · {r.checkpoint?.name || "Unknown checkpoint"}</p><p className="text-xs text-white/60">{r.direction} · {date(r.scannedAt)}{r.timeSource === "device" ? " · Device time (review)" : ""}</p></div></div>)}</section>
      <p className="text-xs text-white/50">Timers are provisional. Offline records on other devices appear only after server synchronisation. Tracked schools include issued and revoked passes, not all registrations.</p>
    </div>
  </main></Shell>;
}
