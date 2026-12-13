  import { useEffect, useRef, useState } from "react";
  import { AlertTriangle, Radio, RefreshCw, Send, CheckCircle2 } from "lucide-react";
  import api from "../api";
  import Shell from "../components/Shell";
  import { useAuth } from "../auth";

  const empty = { checkpoint: "", location: "", schoolName: "", category: "Medical", urgency: "Urgent", description: "" };
  const panel = "rounded-2xl border border-scout-border bg-white p-5 shadow-sm";
  const field = "w-full rounded-xl border border-scout-border bg-white p-3 text-sm focus:border-scout-brown outline-none";
  const btn = "flex items-center justify-center gap-2 rounded-xl bg-scout-primary px-4 py-3 font-semibold text-sm text-white disabled:opacity-40";
  const date = value => value ? new Date(value).toLocaleString("en-LK", { timeZone: "Asia/Colombo" }) : "—";
  const errorText = err => err.response?.data?.message || "Could not confirm the request. Check the connection and retry.";

  export default function EmergencyCentre() {
    const { user, offlineSession } = useAuth();
    const owner = String(user?._id || user?.id || "");
    return <EmergencyWorkspace key={owner} main={user?.adminType === "main"} offlineSession={offlineSession} />;
  }

  function EmergencyWorkspace({ main, offlineSession }) {
    const [online, setOnline] = useState(navigator.onLine);
    const [incidents, setIncidents] = useState([]);
    const [points, setPoints] = useState([]);
    const [checked, setChecked] = useState(null);
    const [error, setError] = useState("");
    const [loadError, setLoadError] = useState("");
    const [notice, setNotice] = useState("");
    const [form, setForm] = useState(empty);
    const [pending, setPending] = useState(null);
    const [busy, setBusy] = useState(false);
    const [filter, setFilter] = useState("Active");
    const [notes, setNotes] = useState({});
    const [refresh, setRefresh] = useState(0);
    const lock = useRef(false);
    const connected = online && !offlineSession;

    useEffect(() => {
      const update = () => setOnline(navigator.onLine);
      window.addEventListener("online", update);
      window.addEventListener("offline", update);
      return () => { window.removeEventListener("online", update); window.removeEventListener("offline", update); };
    }, []);
    useEffect(() => {
      if (!connected) return;
      const controller = new AbortController();
      let active = true, running = false;
      async function load() {
        if (!active || running) return;
        running = true;
        try {
          const { data } = await api.get("/emergency/incidents", { timeout: 10000, signal: controller.signal });
          if (!Array.isArray(data.incidents)) throw new Error("Unexpected report response");
          if (active) { setIncidents(data.incidents); setChecked(data.checkedAt || new Date().toISOString()); setLoadError(""); }
        } catch (err) {
          if (active) { setLoadError(errorText(err)); if ([401,403].includes(err.response?.status)) { setIncidents([]); setChecked(null); } }
        } finally { running = false; }
      }
      load();
      const timer = setInterval(load, 10000);
      window.addEventListener("focus", load);
      return () => { active = false; controller.abort(); clearInterval(timer); window.removeEventListener("focus", load); };
    }, [connected, refresh]);
    useEffect(() => {
      if (!connected) return;
      const controller = new AbortController();
      api.get("/hike/checkpoints", { timeout: 10000, signal: controller.signal }).then(({ data }) => {
        if (!controller.signal.aborted) setPoints((data.checkpoints || []).filter(p => p.isActive !== false));
      }).catch(() => {}); // Manual location remains available.
      return () => controller.abort();
    }, [connected]);

    const change = (key, value) => setForm(old => ({ ...old, [key]: value }));
    async function send(event) {
      event.preventDefault();
      if (lock.current || !connected) return;
      if (!pending && (!form.location.trim() || !form.description.trim())) { setError("Enter a location and description."); return; }
      if (!pending && !window.confirm("Send an urgent incident report to event control? Use radio or phone as well for immediate assistance.")) return;
      const payload = pending || { ...form, requestId: crypto.randomUUID() };
      lock.current = true; setBusy(true); setError(""); setNotice(""); setPending(payload);
      try {
        const { data } = await api.post("/emergency/incidents", payload, { timeout: 10000 });
        if (!data.success || data.incident?.requestId !== payload.requestId) throw new Error("Delivery not confirmed");
        setPending(null); setForm(empty); setNotice("Report received by server. Await acknowledgement; continue your radio/telephone procedure.");
        setIncidents(old => [data.incident, ...old.filter(x => x._id !== data.incident._id)]);
        setRefresh(v => v + 1);
      } catch (err) {
        setError(`${errorText(err)} Delivery is NOT confirmed. Use radio or telephone now.`);
        // Keep the same request ID on retry, even if the server accepted the first request.
        // Explicit validation failures can be corrected as they occur before insertion.
        if ([400,404].includes(err.response?.status)) setPending(null);
        setRefresh(v => v + 1);
      } finally { lock.current = false; setBusy(false); }
    }
    async function transition(incident, action) {
      if (!main || !connected || lock.current) return;
      const resolution = (notes[incident._id] || "").trim();
      if (action === "resolve" && !resolution) { setError("Enter the action taken before resolving."); return; }
      if (!window.confirm(action === "resolve" ? "Confirm assistance is complete and resolve this incident?" : "Acknowledge responsibility for this incident?")) return;
      lock.current = true; setBusy(true); setError(""); setNotice("");
      try {
        const { data } = await api.patch(`/emergency/incidents/${incident._id}/${action}`, action === "resolve" ? { resolution } : {}, { timeout: 10000 });
        if (!data.success || !data.incident?._id) throw new Error("Update not confirmed");
        setIncidents(old => old.map(x => x._id === incident._id ? data.incident : x));
        setNotice(action === "resolve" ? "Incident marked resolved." : "Incident acknowledged. Arrange assistance now.");
      } catch (err) { setError(errorText(err)); }
      finally { lock.current = false; setBusy(false); setRefresh(v => v + 1); }
    }
    const shown = incidents.filter(x => filter === "All" || (filter === "Active" ? x.status !== "Resolved" : x.status === filter));
    return <Shell admin><main className="mx-auto w-full max-w-7xl space-y-5 p-4 sm:p-8">
      <header className="rounded-3xl bg-scout-primary p-6 text-white sm:p-9"><div className="flex items-center gap-2 text-sm font-bold text-red-300"><Radio size={20}/> EVENT SAFETY</div><h1 className="mt-3 text-3xl font-bold">Emergency Control Centre</h1><p className="mt-2 text-sm text-white/70">Report, acknowledge and manage incidents.</p></header>
      <div role="alert" className="rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-900"><strong>Immediate danger:</strong> use the event radio/telephone emergency procedure and contact emergency services as needed. Do not wait for this website. An acknowledged report is not proof assistance has arrived.</div>
      <section className={panel}><div className="flex flex-wrap items-center justify-between gap-3"><div><p className="font-bold">{!connected ? "Offline — cannot deliver alerts" : loadError ? "Connection unconfirmed" : checked ? "Server contacted" : "Connecting…"}</p><p className="text-xs text-scout-muted">Last successful refresh: {date(checked)}</p></div><button type="button" className={btn} disabled={!connected} onClick={() => setRefresh(v => v + 1)}><RefreshCw size={16}/> Refresh</button></div>{loadError && <p role="alert" className="mt-3 text-sm text-red-700">{loadError} — displayed reports may be stale.</p>}</section>
      <div className="grid grid-cols-3 gap-2 sm:gap-4">{["Open", "Acknowledged", "Resolved"].map(status => <article key={status} className={panel}><p className="break-words text-xs text-scout-muted">{status}{status === "Resolved" ? " (recent)" : ""}</p><p className="mt-2 text-2xl font-bold">{checked ? incidents.filter(x => x.status === status).length : "—"}</p></article>)}</div>
      {error && <div role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-800">{error}</div>}
      {notice && <div role="status" className="rounded-xl bg-green-50 p-4 text-sm text-green-800">{notice}</div>}
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <form onSubmit={send} className={`${panel} space-y-4`}><h2 className="flex items-center gap-2 text-lg font-bold"><AlertTriangle className="text-red-700" size={20}/> Report emergency</h2>
        <fieldset disabled={busy || !!pending} className="space-y-3 disabled:opacity-70">
          <label className="block text-sm font-medium">Checkpoint<select className={field} value={form.checkpoint} onChange={e => { const p = points.find(x => x._id === e.target.value); setForm(old => ({ ...old, checkpoint: e.target.value, location: p ? `${p.code} — ${p.name}`.slice(0,250) : "" })); }}><option value="">Other / manual location</option>{points.map(p => <option key={p._id} value={p._id}>{p.code} — {p.name}</option>)}</select></label>
          <label className="block text-sm font-medium">Exact location / directions<input className={field} required maxLength={250} value={form.location} onChange={e => change("location",e.target.value)}/></label>
          <label className="block text-sm font-medium">School name (if known)<input className={field} maxLength={160} value={form.schoolName} onChange={e => change("schoolName",e.target.value)}/></label>
          <label className="block text-sm font-medium">Incident type<select className={field} value={form.category} onChange={e => change("category",e.target.value)}>{["Medical","Missing group","Route hazard","Other"].map(x => <option key={x}>{x}</option>)}</select></label>
          <label className="block text-sm font-medium">Urgency<select className={field} value={form.urgency} onChange={e => change("urgency",e.target.value)}><option>Urgent</option><option>Critical</option></select></label>
          <label className="block text-sm font-medium">What happened / assistance needed<textarea className={field} rows={4} required maxLength={1000} value={form.description} onChange={e => change("description",e.target.value)}/></label>
          <p className="text-xs text-scout-muted">Avoid unnecessary personal or medical details. Use private radio/telephone for sensitive information.</p>
        </fieldset>
        {pending && <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900">Delivery uncertain. Retry the same report without editing it. Keep this page open; unsent drafts are not stored after reload.</p>}
        <button type="submit" disabled={!connected || busy} className="flex w-full items-center justify-center gap-2 rounded-xl bg-red-700 p-4 font-bold text-white disabled:opacity-40"><Send size={18}/>{busy ? "Processing…" : pending ? "Retry same report" : "Send emergency report"}</button>
        </form>
        <section className={`${panel} space-y-4`}><div className="flex flex-wrap items-center justify-between gap-3"><h2 className="font-bold">{main ? "All incidents" : "My reports"}</h2><select className="rounded-lg border border-scout-border p-2 text-sm" value={filter} onChange={e => setFilter(e.target.value)}>{["Active","All","Open","Acknowledged","Resolved"].map(x => <option key={x}>{x}</option>)}</select></div>
        {!shown.length && <p className="py-8 text-center text-sm text-scout-muted">{checked ? "No matching reports in the last response." : "No reports loaded yet."}</p>}
        {shown.map(x => <article key={x._id} className={`space-y-3 rounded-xl border p-4 ${x.status === "Open" ? "border-red-300 bg-red-50" : "border-scout-border bg-white"}`}><div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-bold">{x.urgency} · {x.category}</h3><span className="rounded-full bg-white px-3 py-1 text-xs font-bold">{x.status}</span></div><p className="break-words text-sm font-semibold">{x.location}{x.schoolName ? ` · ${x.schoolName}` : ""}</p><p className="whitespace-pre-wrap break-words text-sm">{x.description}</p><p className="text-xs text-scout-muted">Reported by {x.reporterName} · {date(x.createdAt)}</p>{x.acknowledgedAt && <p className="text-xs">Acknowledged: {date(x.acknowledgedAt)}</p>}{x.resolvedAt && <p className="whitespace-pre-wrap break-words text-sm">Resolved: {date(x.resolvedAt)} · {x.resolution}</p>}
          {main && x.status === "Open" && <button className={btn} type="button" disabled={busy || !connected} onClick={() => transition(x,"acknowledge")}><CheckCircle2 size={16}/> Acknowledge</button>}
          {main && x.status === "Acknowledged" && <><label className="block text-sm">Action taken<textarea className={field} maxLength={1000} value={notes[x._id] || ""} onChange={e => setNotes(old => ({ ...old, [x._id]: e.target.value }))}/></label><button type="button" className={btn} disabled={busy || !connected || !(notes[x._id] || "").trim()} onClick={() => transition(x,"resolve")}>Mark resolved</button></>}
        </article>)}<p className="text-xs text-scout-muted">Refreshes every 10 seconds while connected. Resolved history is limited to the latest 100 reports.</p></section>
      </div>
    </main></Shell>;
  }
