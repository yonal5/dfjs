import { useCallback, useEffect, useRef, useState } from "react";
import { Html5Qrcode } from "html5-qrcode";
import { Camera, ScanLine, RefreshCw, WifiOff, MapPin, Clock, Download } from "lucide-react";
import api from "../api";
import Shell from "../components/Shell";
import { useAuth } from "../auth";
import { readLocal, saveLocal } from "../offline/database";
import { getPendingRecords, queueHikeScan } from "../offline/queue";

const panel = "rounded-2xl border border-scout-border bg-white p-5 shadow-sm";
const field = "w-full rounded-xl border border-scout-border bg-white px-3 py-3 text-sm";
const button = "flex items-center justify-center gap-2 rounded-xl bg-scout-primary px-4 py-3 text-sm font-bold text-white disabled:opacity-40";
const blankPoint = { name: "", code: "", kind: "checkpoint", location: "", order: 1 };
const formatDate = value => value ? new Date(value).toLocaleString() : "—";
const duration = seconds => seconds == null ? "—" : `${Math.floor(Math.max(0, seconds) / 3600)}h ${Math.floor(Math.max(0, seconds) % 3600 / 60)}m ${Math.floor(Math.max(0, seconds) % 60)}s`;
async function fingerprint(token) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token));
  return Array.from(new Uint8Array(digest), n => n.toString(16).padStart(2, "0")).join("");
}

export default function HikeScanner() {
  const { user, offlineSession } = useAuth();
  const owner = String(user?._id || user?.id || "");
  const cacheKey = `hike-reference:${owner}`;
  const [reference, setReference] = useState(null);
  const [tracking, setTracking] = useState([]);
  const [now, setNow] = useState(Date.now());
  const cameraCleanup = useRef(Promise.resolve());
  const [pending, setPending] = useState([]);
  const [checkpointId, setCheckpointId] = useState("");
  const [direction, setDirection] = useState("arrival");
  const [online, setOnline] = useState(navigator.onLine);
  const [cached, setCached] = useState(false);
  const [camera, setCamera] = useState(false);
  const [manual, setManual] = useState("");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const [point, setPoint] = useState(blankPoint);
  const scanLock = useRef(false);
  const cameraCallback = useRef(null);
  const activeOwner = useRef(owner);
  activeOwner.current = owner;
  const checkpoints = reference?.checkpoints || [];
  const selected = checkpoints.find(p => p._id === checkpointId);
  const actualDirection = selected?.kind === "start" ? "departure" : selected?.kind === "finish" ? "arrival" : direction;
  const offline = !online || offlineSession || cached;

  const loadPending = useCallback(async () => {
    try { const records = await getPendingRecords(user); if (activeOwner.current === owner) setPending(records.filter(r => r.type === "HIKE_SCAN")); }
    catch { setError("Cannot read saved scans on this device."); }
  }, [user, owner]);
  const load = useCallback(async () => {
    if (!owner) return;
    setLoading(true); setError("");
    try {
      if (!navigator.onLine || offlineSession) throw new Error("Offline");
      const { data } = await api.get("/hike/reference", { timeout: 15000 });
      if (activeOwner.current !== owner) return;
      const record = { ...data, key: cacheKey };
      await saveLocal("cache", record);
      setReference(record); setCached(false);
      const response = await api.get("/hike/tracking", { timeout: 15000 });
      if (activeOwner.current === owner) setTracking(response.data.tracking || []);
    } catch (err) {
      if (activeOwner.current !== owner) return;
      if (err.response?.status && err.response.status < 500) { setReference(null); setTracking([]); setError(err.response?.data?.message || "Access denied."); return; }
      try {
        const record = await readLocal("cache", cacheKey);
        setReference(record || null); setCached(true); setTracking([]);
        if (!record) setError("Download checkpoint and pass data while connected before scanning offline.");
      } catch { setError("Local storage is unavailable."); }
    } finally { if (activeOwner.current === owner) setLoading(false); }
  }, [owner, cacheKey, offlineSession]);
  useEffect(() => { setReference(null); setTracking([]); setResult(null); setCheckpointId(""); load(); loadPending(); }, [load, loadPending]);
  useEffect(() => {
    const onConnection = () => { setOnline(navigator.onLine); load(); };
    window.addEventListener("online", onConnection);
    window.addEventListener("offline", onConnection);
    window.addEventListener("offline-queue-changed", loadPending);
    window.addEventListener("offline-hike-synced", load);
    return () => { window.removeEventListener("online", onConnection); window.removeEventListener("offline", onConnection); window.removeEventListener("offline-queue-changed", loadPending); window.removeEventListener("offline-hike-synced", load); };
  }, [load, loadPending]);

  useEffect(() => {
    if (offline) return;
    let active = true;
    const tick = setInterval(() => setNow(Date.now()), 1000);
    const refresh = setInterval(async () => {
      if (document.hidden) return;
      try { const { data } = await api.get("/hike/tracking", { timeout: 12000 }); if (active) setTracking(data.tracking || []); } catch {}
    }, 30000);
    return () => { active = false; clearInterval(tick); clearInterval(refresh); };
  }, [offline, owner]);
  useEffect(() => { if (!selected) setCamera(false); }, [selected?._id]);

  const recordScan = async value => {
    if (scanLock.current || !selected) return;
    scanLock.current = true; setBusy(true); setCamera(false); setError(""); setResult(null);
    const token = String(value).trim();
    const capturedAt = new Date().toISOString();
    try {
      if (!/^GLGMCT:[0-9a-f]{64}$/.test(token)) throw new Error("Not a valid GLGMCT QR pass.");
      const payload = { token, checkpointId, direction: actualDirection };
      if (!offline && navigator.onLine) {
        try {
          const { data } = await api.post("/hike/scan", payload, { timeout: 12000 });
          setResult(data); setManual(""); load(); return;
        } catch (err) {
          const waiting = ["WAIT_FOR_START", "WAIT_FOR_ARRIVAL"].includes(err.response?.data?.code);
          if (err.response && err.response.status < 500 && !waiting) throw err;
          // A lost response may already have created the scan. The server's unique index prevents duplication.
        }
      }
      if (!reference || Date.now() - new Date(reference.downloadedAt).getTime() > 24 * 3600000) throw new Error("Offline pass data is older than 24 hours. Refresh it online first.");
      const hash = await fingerprint(token);
      const match = reference.passes.find(pass => pass.hash === hash);
      if (!match) throw new Error("Pass not found in downloaded data. Connect and refresh; do not accept an unknown pass.");
      const record = await queueHikeScan(user, { ...payload, capturedAt }, { schoolId: match.school._id, schoolName: match.school.schoolName, checkpointName: selected.name });
      setResult({ school: match.school, checkpoint: selected.name, direction: actualDirection, scannedAt: record.payload.capturedAt, queued: true });
      setManual("");
    } catch (err) { setError(err.response?.data?.message || err.message || "Scan could not be recorded."); }
    finally { setBusy(false); scanLock.current = false; }
  };
  cameraCallback.current = recordScan;
  useEffect(() => {
    if (!camera) return;
    let cancelled = false, accepted = false, scanner;
    const start = cameraCleanup.current.then(async () => {
      if (cancelled) return;
      scanner = new Html5Qrcode("hike-camera-reader");
      await scanner.start({ facingMode: "environment" }, { fps: 8, qrbox: (w,h) => ({ width: Math.floor(Math.min(w,h)*0.72), height: Math.floor(Math.min(w,h)*0.72) }) }, text => {
        if (!cancelled && !accepted) { accepted = true; cameraCallback.current(text); }
      }, () => {});
    }).catch(err => { if (!cancelled) { setError(`Camera unavailable: ${String(err)}. Use manual entry instead.`); setCamera(false); } });
    return () => { cancelled = true; cameraCleanup.current = start.then(async () => { try { if (scanner?.isScanning) await scanner.stop(); scanner?.clear(); } catch {} }); };
  }, [camera]);
  const createPoint = async e => {
    e.preventDefault(); setBusy(true); setError("");
    try { await api.post("/hike/checkpoints", { ...point, order: Number(point.order) }); setPoint(blankPoint); await load(); }
    catch (err) { setError(err.response?.data?.message || "Unable to create checkpoint."); }
    finally { setBusy(false); }
  };

  return <Shell admin><main className="mx-auto w-full max-w-7xl space-y-5 px-4 py-6 sm:px-8">
    <header className="rounded-3xl bg-scout-primary p-6 text-white sm:p-9"><div className="flex items-center gap-3 text-scout-accent"><ScanLine size={25}/><span className="text-xs font-bold uppercase tracking-widest">GLGMCT · Event control</span></div><h1 className="mt-3 text-3xl font-bold">Hike scanner & tracking</h1><p className="mt-2 text-sm text-white/70">Record school checkpoint visits and monitor elapsed hike time.</p></header>
    <section className={panel}><div className="flex flex-wrap items-center justify-between gap-3"><div><p className="font-bold">{offline ? "Offline / cached data" : "Connected"}</p><p className="text-xs text-scout-muted">Last downloaded: {formatDate(reference?.downloadedAt)}</p></div><button className={button} disabled={loading || busy || !online} onClick={load}><Download size={17}/> Refresh offline data</button></div>{offline && <p className="mt-3 flex gap-2 rounded-xl bg-amber-50 p-3 text-sm text-amber-900"><WifiOff size={19}/> Offline scans are provisional until server confirmation. Keep the printed log as backup.</p>}</section>
    {error && <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-800">{error}</p>}
    <div className="grid gap-5 lg:grid-cols-2">
      <section className={panel}><h2 className="mb-4 flex items-center gap-2 text-lg font-bold"><Camera size={20}/> Scan school pass</h2>
        <label className="block text-sm font-semibold">Checkpoint<select className={`${field} mt-2`} value={checkpointId} disabled={camera || busy || loading} onChange={e => {setCheckpointId(e.target.value);setResult(null);}}><option value="">Select checkpoint</option>{checkpoints.map(p => <option key={p._id} value={p._id}>{p.code} — {p.name}</option>)}</select></label>
        <label className="mt-4 block text-sm font-semibold">Scan direction<select className={`${field} mt-2`} value={actualDirection} disabled={!selected || selected.kind !== "checkpoint" || camera || busy} onChange={e => setDirection(e.target.value)}><option value="arrival">Arrival</option><option value="departure">Departure</option></select></label>
        <div className="mt-4 overflow-hidden rounded-xl bg-scout-primary text-white"><div id="hike-camera-reader" className="w-full"/>{!camera && <div className="flex min-h-28 flex-col items-center justify-center gap-2 p-4 text-white/70"><ScanLine size={42}/><span className="text-sm">Camera ready when started</span></div>}</div>
        <button className={`${button} mt-3 w-full`} disabled={!selected || busy || loading} onClick={() => setCamera(v => !v)}>{camera ? "Stop camera" : "Start camera"}</button>
        <form className="mt-4 space-y-2" onSubmit={e => {e.preventDefault();recordScan(manual);}}><label className="text-sm font-semibold" htmlFor="manual-pass">Manual QR token (if camera fails)</label><input id="manual-pass" className={field} value={manual} onChange={e => setManual(e.target.value)} placeholder="GLGMCT:…" autoComplete="off" disabled={camera || busy}/><button className={`${button} w-full`} disabled={!selected || !manual.trim() || camera || busy || loading}>{busy ? "Recording…" : "Record scan"}</button></form>
        {result && <div className={`mt-4 rounded-xl p-4 ${result.queued ? "bg-amber-50 text-amber-900" : "bg-green-50 text-green-900"}`}><p className="font-bold">{result.queued ? "Saved locally · awaiting upload" : result.duplicate ? "Already recorded · original time" : "Server confirmed"}</p><p className="mt-2 text-lg font-bold">{result.school?.schoolName}</p><p>{result.checkpoint} · {result.direction}</p><p className="mt-2 font-mono">{formatDate(result.scannedAt)}</p></div>}
      </section>
      <div className="space-y-5">
        {user?.adminType === "main" && <section className={panel}><h2 className="mb-3 flex items-center gap-2 font-bold"><MapPin size={19}/> Create checkpoint</h2><form className="grid gap-3" onSubmit={createPoint}><input className={field} placeholder="Checkpoint name" required maxLength={100} value={point.name} onChange={e=>setPoint({...point,name:e.target.value})}/><select className={field} value={point.kind} onChange={e=>setPoint({...point,kind:e.target.value})}><option value="start">Start</option><option value="checkpoint">Checkpoint</option><option value="finish">Finish</option></select>{point.kind === "checkpoint" && <input className={field} placeholder="Code e.g. CP01" required value={point.code} onChange={e=>setPoint({...point,code:e.target.value})}/>}<input className={field} placeholder="Location (optional)" value={point.location} onChange={e=>setPoint({...point,location:e.target.value})}/><label className="text-sm">Order<input type="number" min="0" required className={field} value={point.order} onChange={e=>setPoint({...point,order:e.target.value})}/></label><button className={button} disabled={offline || busy}>Create checkpoint</button></form></section>}
        <section className={panel}><h2 className="font-bold">Locally saved scans ({pending.length})</h2><p className="mt-1 text-xs text-scout-muted">Records remain here until confirmed. Failed records require administrator review.</p>{pending.map(r=><div className="mt-3 rounded-xl bg-scout-surface p-3 text-sm" key={r.id}><p className="font-bold">{r.schoolName} · {r.checkpointName}</p><p>{r.payload.direction} · {formatDate(r.payload.capturedAt)}</p><p className={r.status === "failed" ? "text-red-700" : "text-amber-700"}>{r.status === "failed" ? "Failed" : "Pending"}{r.lastError ? ` — ${r.lastError}` : ""}</p></div>)}</section>
      </div>
    </div>
    <section className={panel}><div className="flex flex-wrap items-center justify-between gap-3"><h2 className="flex items-center gap-2 text-lg font-bold"><Clock size={20}/> School progress</h2><button className={button} disabled={offline || loading} onClick={load}><RefreshCw size={16}/> Refresh</button></div><p className="mt-2 text-xs text-scout-muted">Tracking refreshes every 30 seconds while connected. Running timers use this device clock; device-recorded scan times require review before final results.</p>{offline ? <p className="mt-4 text-sm">Live tracking unavailable offline.</p> : tracking.length === 0 ? <p className="mt-4 text-sm text-scout-muted">No issued school passes yet.</p> : <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">{tracking.map(s=><article className="rounded-xl border border-scout-border p-4" key={s.schoolId}><p className="font-bold">{s.schoolName}</p><p className="mt-1 text-sm">{s.status} · {s.completedCheckpoints}/{s.totalCheckpoints} checkpoints</p><p className="mt-3 text-2xl font-bold tabular-nums">{duration(s.status === "On trail" && s.startedAt ? Math.floor((now - new Date(s.startedAt).getTime()) / 1000) : s.elapsedSeconds)}</p>{s.needsTimeReview && <p className="mt-2 text-xs font-bold text-amber-700">Device time — review required</p>}<p className="mt-2 text-xs">Start: {formatDate(s.startedAt)}<br/>Finish: {formatDate(s.finishedAt)}</p><details className="mt-3 text-sm"><summary className="cursor-pointer font-semibold">Scan history</summary>{s.records.map(r=><p className="mt-2 text-xs" key={r._id}>{r.checkpoint?.name} · {r.direction} · {formatDate(r.scannedAt)}</p>)}{s.records.filter(r=>r.direction==="arrival" && r.checkpoint?.kind==="checkpoint").map(a=>{const d=s.records.find(r=>r.direction==="departure"&&r.checkpoint?._id===a.checkpoint?._id);return d?<p key={`duration-${a._id}`} className="mt-2 text-xs font-semibold">{a.checkpoint.name}: {duration((new Date(d.scannedAt)-new Date(a.scannedAt))/1000)}</p>:null;})}</details></article>)}</div>}</section>
  </main></Shell>;
}
