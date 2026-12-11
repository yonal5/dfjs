import {
  useCallback,
  useEffect,
  useRef,
  useState
} from "react";

import {
  WifiOff,
  Database,
  CloudUpload,
  RefreshCw,
  CheckCircle2,
  AlertTriangle
} from "lucide-react";

import { useAuth } from "../auth";

import {
  getPendingRecords
} from "../offline/queue";

import {
  syncPendingScores
} from "../offline/sync";

export default function OfflineQueueStatus() {
  const { user, offlineSession } = useAuth();

  const [online, setOnline] = useState(
    navigator.onLine
  );

  const [records, setRecords] = useState([]);
  const [syncing, setSyncing] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [progress, setProgress] = useState({
    total: 0,
    uploaded: 0,
    failed: 0
  });

  const busy = useRef(false);

  const allowed =
    user?.role === "admin" &&
    ["main", "checkpoint"].includes(
      user.adminType
    );

  const refresh = useCallback(async () => {
    if (!user) {
      setRecords([]);
      return;
    }

    try {
      const pending =
        await getPendingRecords(user);

      setRecords(pending);

    } catch {
      setError(
        "Could not read offline records."
      );
    }
  }, [user]);

  const sync = useCallback(async () => {
    if (
      !allowed ||
      offlineSession ||
      !navigator.onLine ||
      busy.current
    ) {
      return;
    }

    busy.current = true;

    setSyncing(true);
    setError("");
    setMessage("");

    try {
      const localRecords = await getPendingRecords(user);
      if (!localRecords.some(r => r.status !== "failed")) return;
      const result = await syncPendingScores(
        user,
        setProgress
      );

      if (result.uploaded > 0) {
        setMessage(
          `${result.uploaded} records synchronised.`
        );
      }

      if (result.failed > 0) {
        setError(
          `${result.failed} records could not be uploaded.`
        );
      }

    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Synchronisation failed."
      );

    } finally {
      busy.current = false;
      setSyncing(false);

      await refresh();
    }
  }, [
    allowed,
    offlineSession,
    user,
    refresh
  ]);

  useEffect(() => {
    refresh();

    const handleOnline = () => {
      setOnline(true);
      sync();
    };

    const handleOffline = () => {
      setOnline(false);
    };

    window.addEventListener(
      "online",
      handleOnline
    );

    window.addEventListener(
      "offline",
      handleOffline
    );

    window.addEventListener(
      "offline-queue-changed",
      refresh
    );

    const timer = setInterval(() => {
      if (
        navigator.onLine &&
        !offlineSession
      ) {
        sync();
      }
    }, 30000);

    return () => {
      clearInterval(timer);

      window.removeEventListener(
        "online",
        handleOnline
      );

      window.removeEventListener(
        "offline",
        handleOffline
      );

      window.removeEventListener(
        "offline-queue-changed",
        refresh
      );
    };
  }, [
    refresh,
    sync,
    offlineSession
  ]);

  const pending = records.filter(
    record => record.status !== "failed"
  ).length;

  const failed = records.filter(
    record => record.status === "failed"
  ).length;

  const offline = !online || offlineSession;

  const percentage = progress.total
    ? Math.round(
        progress.uploaded /
        progress.total *
        100
      )
    : 0;

  useEffect(() => {
    if (
      allowed &&
      pending > 0 &&
      !offline
    ) {
      sync();
    }
  }, [
    allowed,
    pending,
    offline,
    sync
  ]);

  if (!user) return null;

  if (
    !offline &&
    !records.length &&
    !syncing &&
    !message &&
    !error
  ) {
    return null;
  }

  return (
    <section className="fixed bottom-5 right-5 z-[100] w-[360px] max-w-[calc(100vw-40px)] rounded-2xl border border-white/10 bg-scout-primary p-5 text-white shadow-2xl">

      <div className="flex items-center gap-3">

        <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-scout-accent/10 text-scout-accent">

          {offline ? (
            <WifiOff size={24} />
          ) : syncing ? (
            <RefreshCw
              size={24}
              className="animate-spin"
            />
          ) : (
            <CloudUpload size={24} />
          )}

        </div>

        <div>

          <h3 className="font-bold text-scout-accent">

            {offline
              ? "Offline mode"
              : syncing
                ? "Synchronising..."
                : "Offline sync centre"}

          </h3>

          <p className="mt-1 text-xs text-white/50">

            {offline
              ? "Server connection unavailable"
              : "Checkpoint records"}

          </p>

        </div>

      </div>

      {allowed && (
        <>

          <div className="my-5 grid grid-cols-3 gap-2">

            {[
              ["Pending", pending, "text-amber-400"],
              ["Uploaded", progress.uploaded, "text-green-400"],
              ["Failed", failed, "text-red-400"]
            ].map(([label, value, color]) => (
              <div
                key={label}
                className="rounded-xl bg-white/5 p-3 text-center"
              >

                <p className="text-[10px] text-white/50">
                  {label}
                </p>

                <p className={`mt-1 text-2xl font-bold ${color}`}>
                  {value}
                </p>

              </div>
            ))}

          </div>

          {syncing && (
            <div className="mb-4">

              <div className="mb-2 flex justify-between text-xs">

                <span>Upload progress</span>

                <span>{percentage}%</span>

              </div>

              <div className="h-2 overflow-hidden rounded-full bg-white/10">

                <div
                  className="h-full rounded-full bg-scout-accent transition-all duration-500"
                  style={{
                    width: `${percentage}%`
                  }}
                />

              </div>

            </div>
          )}

          {message && (
            <div className="mb-3 flex items-center gap-2 rounded-xl bg-green-500/10 p-3 text-xs text-green-300">

              <CheckCircle2
                size={17}
                className="shrink-0"
              />

              <span className="flex-1">
                {message}
              </span>

              <button
                type="button"
                onClick={() => setMessage("")}
              >
                Dismiss
              </button>

            </div>
          )}

          {error && (
            <div className="mb-3 flex items-start gap-2 rounded-xl bg-red-500/10 p-3 text-xs text-red-300">

              <AlertTriangle
                size={17}
                className="shrink-0"
              />

              <span className="flex-1">
                {error}
              </span>

              <button
                type="button"
                onClick={() => setError("")}
              >
                Dismiss
              </button>

            </div>
          )}

          <button
            type="button"
            disabled={
              offline ||
              syncing ||
              pending === 0
            }
            onClick={sync}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-scout-accent px-4 py-3 text-sm font-bold text-scout-primary transition-colors hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
          >

            <RefreshCw
              size={17}
              className={
                syncing ? "animate-spin" : ""
              }
            />

            {offline
              ? "Waiting for connection"
              : syncing
                ? "Uploading records..."
                : pending
                  ? "Sync now"
                  : "No pending uploads"}

          </button>

        </>
      )}

    </section>
  );
}