import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AlertTriangle, WifiOff, ShieldCheck } from "lucide-react";
import { useAuth } from "../auth";
import api from "../api";

export default function EmergencyAlert() {
  const { user, offlineSession } = useAuth();
  const owner = String(user?._id || user?.id || "");
  if (user?.role !== "admin" || user?.adminType !== "main" || !owner) return null;
  return <AlertMonitor key={owner} offlineSession={offlineSession} />;
}

function AlertMonitor({ offlineSession }) {
  const [snapshot, setSnapshot] = useState(null);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    let running = false;
    const controller = new AbortController();
    async function load() {
      if (!active || running) return;
      if (!navigator.onLine || offlineSession) {
        setStatus("offline");
        return;
      }
      running = true;
      try {
        const { data } = await api.get("/emergency/summary", { timeout: 15000, signal: controller.signal });
        if (!Number.isInteger(data?.open) || !Number.isInteger(data?.acknowledged) || data.open < 0 || data.acknowledged < 0) throw new Error("Invalid emergency summary");
        if (active) {
          setSnapshot(data);
          setStatus(navigator.onLine ? "connected" : "offline");
          setError("");
        }
      } catch (err) {
        if (active) {
          setStatus(navigator.onLine ? "unavailable" : "offline");
          setError(err.response?.status ? `HTTP ${err.response.status}` : "Connection failed");
          if ([401, 403].includes(err.response?.status)) setSnapshot(null);
        }
      } finally { running = false; }
    }
    const offline = () => setStatus("offline");
    load();
    const timer = setInterval(load, 10000);
    window.addEventListener("online", load);
    window.addEventListener("offline", offline);
    window.addEventListener("focus", load);
    return () => {
      active = false;
      controller.abort();
      clearInterval(timer);
      window.removeEventListener("online", load);
      window.removeEventListener("offline", offline);
      window.removeEventListener("focus", load);
    };
  }, [offlineSession]);

  const open = snapshot?.open || 0;
  const acknowledged = snapshot?.acknowledged || 0;
  const stale = offlineSession || status === "offline" || status === "unavailable";
  if (open > 0) return (
    <Link to="/admin/emergency" role="alert" className="relative z-30 flex w-full flex-wrap items-center justify-center gap-2 bg-red-800 px-4 py-3 text-center text-sm font-bold text-white print:hidden">
      <AlertTriangle size={19} className="shrink-0 animate-pulse motion-reduce:animate-none" />
      {stale ? "Last known: " : ""}{open} unacknowledged emergency reports
      {acknowledged > 0 && <span>· {acknowledged} acknowledged</span>}
      {stale && <span className="text-amber-200">Feed unavailable — use radio/telephone</span>}
      <span className="underline">Open emergency centre</span>
    </Link>
  );
  if (stale || acknowledged > 0) return (
    <div className="flex justify-end px-4 py-2 print:hidden">
      <Link to="/admin/emergency" role="status" title={error || undefined} className="inline-flex max-w-full flex-wrap items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800">
        {stale ? <WifiOff size={15} className="shrink-0" /> : <ShieldCheck size={15} className="shrink-0" />}
        {stale ? "Emergency feed unavailable — use radio/telephone" : `${acknowledged} acknowledged — awaiting resolution`}
        {stale && acknowledged > 0 && <span>· {acknowledged} last known acknowledged</span>}
      </Link>
    </div>
  );
  return null;
}
