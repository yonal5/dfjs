import { useEffect, useState } from "react";

import {
  Wifi,
  WifiOff,
  CheckCircle2
} from "lucide-react";

export default function OfflineStatus() {
  const [online, setOnline] = useState(
    navigator.onLine
  );

  const [reconnected, setReconnected] =
    useState(false);

  useEffect(() => {
    let timeout;

    const handleOnline = () => {
      clearTimeout(timeout);

      setOnline(true);
      setReconnected(true);

      timeout = setTimeout(() => {
        setReconnected(false);
      }, 4000);
    };

    const handleOffline = () => {
      clearTimeout(timeout);

      setOnline(false);
      setReconnected(false);
    };

    window.addEventListener(
      "online",
      handleOnline
    );

    window.addEventListener(
      "offline",
      handleOffline
    );

    return () => {
      clearTimeout(timeout);

      window.removeEventListener(
        "online",
        handleOnline
      );

      window.removeEventListener(
        "offline",
        handleOffline
      );
    };
  }, []);

  return (
    <div
      role="status"
      className="pointer-events-none fixed bottom-5 right-5 z-[100] max-w-[calc(100vw-40px)]"
    >

      {!online && (
        <div className="flex items-center gap-3 rounded-2xl border border-amber-400/30 bg-[#24291f] px-5 py-4 text-white shadow-2xl">

          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-400/10 text-amber-400">

            <WifiOff size={23} />

          </div>

          <div>

            <p className="text-sm font-bold text-amber-400">
              Offline Mode
            </p>

            <p className="mt-1 text-xs text-white/60">
              Cached pages available. Saving requires internet.
            </p>

          </div>

        </div>
      )}

      {online && reconnected && (
        <div className="flex items-center gap-3 rounded-2xl border border-green-400/20 bg-[#182c20] px-5 py-4 text-white shadow-2xl">

          <CheckCircle2
            size={25}
            className="shrink-0 text-green-400"
          />

          <div>

            <p className="text-sm font-bold text-green-400">
              Connection restored
            </p>

            <p className="mt-1 text-xs text-white/60">
              Network connection is available again.
            </p>

          </div>

        </div>
      )}

    </div>
  );
}