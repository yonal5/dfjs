import { useEffect, useState } from "react";

import {
  CloudDownload,
  Download,
  CheckCircle2,
  RefreshCw
} from "lucide-react";

import { useAuth } from "../auth";

import {
  downloadReferenceData,
  getOfflineReferenceData
} from "../offline/referenceData";

export default function OfflinePreparation() {
  const { user } = useAuth();

  const [data, setData] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    setData(null);

    if (user) {
      getOfflineReferenceData(user)
        .then(record => {
          if (active) setData(record || null);
        })
        .catch(() => {
          if (active) {
            setError("Could not read offline data.");
          }
        });
    }

    return () => {
      active = false;
    };
  }, [user]);

  const download = async () => {
    setBusy(true);
    setError("");

    try {
      const record =
        await downloadReferenceData(user);

      setData(record);

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Download failed. Check your connection."
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="rounded-2xl border border-scout-border bg-scout-surface p-5 shadow-sm sm:p-6">

      <div className="flex items-center gap-4">

        <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-scout-primary text-scout-accent">

          <CloudDownload size={25} />

        </div>

        <div>

          <h2 className="text-lg font-bold text-scout-primary">
            Offline preparation
          </h2>

          <p className="mt-1 text-xs text-scout-muted">
            Download essential data before starting the hike.
          </p>

        </div>

      </div>

      <div className="my-5 grid grid-cols-2 gap-3">

        <div className="rounded-xl border border-scout-border bg-white p-4">

          <p className="text-xs text-scout-muted">
            Schools downloaded
          </p>

          <p className="mt-2 text-3xl font-bold text-scout-primary">
            {data?.schools?.length || 0}
          </p>

        </div>

        <div className="rounded-xl border border-scout-border bg-white p-4">

          <p className="text-xs text-scout-muted">
            Events downloaded
          </p>

          <p className="mt-2 text-3xl font-bold text-scout-primary">
            {data?.events?.length || 0}
          </p>

        </div>

      </div>

      {data && (
        <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-green-700">

          <CheckCircle2 size={18} />

          Reference data ready for offline use

        </div>
      )}

      {data?.downloadedAt && (
        <p className="mb-4 text-xs text-scout-muted">

          Last downloaded:{" "}

          {new Date(
            data.downloadedAt
          ).toLocaleString()}

        </p>
      )}

      {error && (
        <div className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <button
        type="button"
        disabled={busy}
        onClick={download}
        className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-scout-primary px-4 py-3 text-sm font-bold text-white transition-colors hover:bg-scout-secondary disabled:opacity-50"
      >

        {busy ? (
          <RefreshCw
            size={17}
            className="animate-spin"
          />
        ) : (
          <Download size={17} />
        )}

        {busy
          ? "Downloading..."
          : "Download latest data"}

      </button>

    </section>
  );
}