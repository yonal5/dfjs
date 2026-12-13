import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AlertTriangle } from "lucide-react";
import { useAuth } from "../auth";
import api from "../api";

export default function EmergencyAlert() {
  const { user, offlineSession } = useAuth();
  const owner = String(user?._id || user?.id || "");
  if (user?.role !== "admin" || user?.adminType !== "main" || !owner) return null;
  return <AlertMonitor key={owner} offlineSession={offlineSession}/>;
}
function AlertMonitor({ offlineSession }) {
  const [snapshot, setSnapshot] = useState(null);
  const [unavailable, setUnavailable] = useState(true);
  useEffect(() => {
    let active = true, running = false;
    const controller = new AbortController();
    async function load() {
      if (!active || running) return;
      if (!navigator.onLine || offlineSession) { setUnavailable(true); return; }
      running = true;
      try {
        const { data } = await api.get("/emergency/summary", { timeout: 8000, signal: controller.signal });
        if (!Number.isInteger(data.open) || !Number.isInteger(data.acknowledged)) throw new Error("Invalid summary");
        if (active) { setSnapshot(data); setUnavailable(false); }
      } catch (err) { if (active) { setUnavailable(true); if ([401,403].includes(err.response?.status)) setSnapshot(null); } }
      finally { running = false; }
    }
    const offline = () => setUnavailable(true);
    load(); const timer = setInterval(load, 10000);
    window.addEventListener("online",load); window.addEventListener("offline",offline); window.addEventListener("focus",load);
    return () => { active = false; controller.abort(); clearInterval(timer); window.removeEventListener("online",load); window.removeEventListener("offline",offline); window.removeEventListener("focus",load); };
  }, [offlineSession]);
  const open = snapshot?.open || 0, acknowledged = snapshot?.acknowledged || 0;
  if (!unavailable && !offlineSession && open + acknowledged === 0) return null;
  const stale = unavailable || offlineSession;
  return <Link to="/admin/emergency" role="status" className={`print:hidden relative z-40 flex w-full flex-wrap items-center justify-center gap-2 px-4 py-3 text-center text-sm font-bold text-white ${stale ? "bg-amber-800" : "bg-red-800"}`}><AlertTriangle size={19} className="shrink-0"/>{stale ? "Emergency feed unavailable — use radio/telephone" : `${open} unacknowledged · ${acknowledged} acknowledged emergency reports`} {stale && snapshot ? `(last known: ${open + acknowledged} active)` : ""}<span className="underline">Open emergency centre</span></Link>;
}
