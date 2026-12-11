import { useCallback, useEffect, useRef, useState } from "react";

import {
  ShieldCheck,
  Medal,
  TrendingUp,
  Plus,
  RefreshCw,
  Pencil,
  Trash2,
  X,
  Save,
  Wifi,
  WifiOff,
  Database,
  Clock,
  CheckCircle2,
  AlertTriangle
} from "lucide-react";

import api from "../api";
import Shell from "../components/Shell";
import { useAuth } from "../auth";

import OfflinePreparation from "../components/OfflinePreparation";

import {
  getOfflineReferenceData
} from "../offline/referenceData";

import {
  queueScore,
  getPendingRecords
} from "../offline/queue";

const blankScore = {
  school: "",
  event: "",
  category: "Sports",
  title: "",
  marks: "",
  maxMarks: "",
  position: "",
  points: 0,
  description: "",
  evidenceUrl: ""
};

const categories = [
  "Sports",
  "Scouting",
  "Achievement"
];

const fieldClass =
  "w-full min-w-0 rounded-xl border border-scout-border bg-white px-4 py-3 text-sm font-normal outline-none transition-colors focus:border-scout-golden focus:ring-2 focus:ring-scout-golden/10 disabled:opacity-50";

const secondaryButton =
  "inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-scout-border bg-white px-4 py-2.5 text-sm font-semibold text-scout-primary transition-colors hover:bg-scout-surface disabled:cursor-not-allowed disabled:opacity-50";

const primaryButton =
  "inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-scout-primary px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-scout-secondary disabled:cursor-not-allowed disabled:opacity-50";

const cardClass =
  "rounded-2xl border border-scout-border bg-white p-5 shadow-sm sm:p-7";

const tableClass =
  "w-full min-w-[720px] border-collapse text-left text-sm [&_th]:whitespace-nowrap [&_th]:bg-scout-surface [&_th]:px-4 [&_th]:py-3 [&_th]:text-xs [&_th]:font-bold [&_th]:text-scout-muted [&_td]:border-b [&_td]:border-scout-border/40 [&_td]:px-4 [&_td]:py-4";

export default function CheckpointDashboard() {
  const { user, offlineSession } = useAuth();

  // ========================================
  // DASHBOARD STATE
  // ========================================

  const [tab, setTab] = useState("scores");

  const [schools, setSchools] = useState([]);
  const [events, setEvents] = useState([]);
  const [scores, setScores] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);
  const [pendingRecords, setPendingRecords] = useState([]);

  const [categoryFilter, setCategoryFilter] =
    useState("Overall");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ ...blankScore });

  const [online, setOnline] = useState(
    navigator.onLine
  );

  const [usingOfflineData, setUsingOfflineData] =
    useState(false);

  const [lastDownloaded, setLastDownloaded] =
    useState(null);

  const [ready, setReady] = useState(false);

  const savingRef = useRef(false);
  const loadVersion = useRef(0);

  const offline =
    !online ||
    offlineSession ||
    usingOfflineData;

  // ========================================
  // ERROR HANDLER
  // ========================================

  const fail = err => {
    setError(
      err.response?.data?.message ||
      err.message ||
      "Action failed. Please try again."
    );

    setNotice("");
  };

  // ========================================
  // LOAD PENDING OFFLINE RECORDS
  // ========================================

  const loadPending = useCallback(async () => {
    if (!user) {
      setPendingRecords([]);
      return;
    }

    try {
      const records = await getPendingRecords(user);

      setPendingRecords(
        records
          .filter(record => record.type === "CREATE_SCORE")
          .sort(
            (a, b) =>
              new Date(b.createdAt) -
              new Date(a.createdAt)
          )
      );
    } catch {
      setError(
        "Could not read locally saved score records."
      );
    }
  }, [user]);

  // ========================================
  // LOAD ONLINE OR OFFLINE DATA
  // ========================================

  const load = useCallback(async () => {
    if (!user) return;

    const version = ++loadVersion.current;

    const isCurrent = () =>
      version === loadVersion.current;

    setLoading(true);
    setReady(false);
    setError("");

    const loadOffline = async () => {
      const cached =
        await getOfflineReferenceData(user);

      if (!isCurrent()) return;

      setUsingOfflineData(true);

      setScores([]);
      setLeaderboard([]);

      if (!cached) {
        setSchools([]);
        setEvents([]);
        setLastDownloaded(null);

        setError(
          "No offline data downloaded. Connect to the internet and prepare this device first."
        );

        return;
      }

      setSchools(cached.schools || []);
      setEvents(cached.events || []);

      setLastDownloaded(
        cached.downloadedAt || null
      );

      setReady(true);
    };

    try {
      // Avoid unnecessary network requests
      // when the device is already offline.

      if (!navigator.onLine || offlineSession) {
        await loadOffline();
        return;
      }

      const options = {
        timeout: 20000
      };

      const rankingPath =
        categoryFilter === "Overall"
          ? "/admin/leaderboard"
          : `/admin/leaderboard?category=${encodeURIComponent(
              categoryFilter
            )}`;

      const [reference, sc, r] = await Promise.all([
        api.get("/offline/reference", options),
        api.get("/admin/scores", options),
        api.get(rankingPath, options)
      ]);

      if (!isCurrent()) return;

      setSchools(reference.data.schools || []);
      setEvents(reference.data.events || []);
      setScores(sc.data.scores || []);
      setLeaderboard(r.data.leaderboard || []);

      setLastDownloaded(null);

      setUsingOfflineData(false);
      setReady(true);


    } catch (err) {
      if (!isCurrent()) return;

      const status = err.response?.status;

      // Do not bypass permission or
      // authentication errors.

      if (err.response && status < 500) {
        setUsingOfflineData(false);
        setSchools([]);
        setEvents([]);
        setScores([]);
        setLeaderboard([]);

        setError(
          err.response?.data?.message ||
          "Could not load checkpoint data."
        );

        return;
      }

      try {
        await loadOffline();
      } catch {
        if (!isCurrent()) return;

        setSchools([]);
        setEvents([]);
        setScores([]);
        setLeaderboard([]);

        setError(
          "Could not load offline checkpoint data."
        );
      }

    } finally {
      if (isCurrent()) {
        setLoading(false);
      }
    }
  }, [categoryFilter, user, offlineSession]);

  // ========================================
  // INITIAL DATA LOADING
  // ========================================

  useEffect(() => {
    load();

    return () => {
      loadVersion.current++;
    };
  }, [load]);

  useEffect(() => {
    loadPending();

    window.addEventListener(
      "offline-queue-changed",
      loadPending
    );

    return () => {
      window.removeEventListener(
        "offline-queue-changed",
        loadPending
      );
    };
  }, [loadPending]);

  useEffect(() => {
    const handleSynced = () => {
      load();
      loadPending();
    };
    window.addEventListener("offline-score-synced", handleSynced);
    return () => window.removeEventListener("offline-score-synced", handleSynced);
  }, [load, loadPending]);

  // ========================================
  // INTERNET CONNECTION MONITOR
  // ========================================

  useEffect(() => {
    const handleOnline = () => {
      setOnline(true);

      load();
      loadPending();
    };

    const handleOffline = () => {
      setOnline(false);

      load();
      loadPending();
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
      window.removeEventListener(
        "online",
        handleOnline
      );

      window.removeEventListener(
        "offline",
        handleOffline
      );
    };
  }, [load, loadPending]);

  // ========================================
  // MODAL MANAGEMENT
  // ========================================

  const closeModal = () => {
    if (savingRef.current) return;

    setModal(false);
    setEditing(null);
    setForm({ ...blankScore });
  };

  useEffect(() => {
    if (!modal) return;

    const previousOverflow =
      document.body.style.overflow;

    document.body.style.overflow = "hidden";

    const handleKeyDown = event => {
      if (
        event.key === "Escape" &&
        !savingRef.current
      ) {
        setModal(false);
      }
    };

    window.addEventListener(
      "keydown",
      handleKeyDown
    );

    return () => {
      document.body.style.overflow =
        previousOverflow;

      window.removeEventListener(
        "keydown",
        handleKeyDown
      );
    };
  }, [modal]);

  // ========================================
  // OPEN SCORE FORM
  // ========================================

  const openScore = score => {
    setError("");
    setNotice("");

    if (!ready || loading) {
      setError(
        "Load checkpoint data before entering scores."
      );

      return;
    }

    if (score && offline) {
      setError(
        "Editing existing scores requires internet."
      );

      return;
    }

    setEditing(score?._id || null);

    setForm(
      score
        ? {
            ...blankScore,

            school:
              score.school?._id ||
              score.school ||
              "",

            event:
              score.event?._id ||
              score.event ||
              "",

            category:
              score.category || "Sports",

            title:
              score.title || "",

            marks:
              score.marks ?? "",

            maxMarks:
              score.maxMarks ?? "",

            position:
              score.position ?? "",

            points:
              score.points ?? 0,

            description:
              score.description || "",

            evidenceUrl:
              score.evidenceUrl || ""
          }
        : { ...blankScore }
    );

    setModal(true);
  };

  // ========================================
  // VALIDATE SCORE
  // ========================================

  const validateScore = () => {
    if (!schools.some(school => String(school._id) === String(form.school))) {
      throw new Error(
        "Please select a school."
      );
    }

    if (form.event && !events.some(event => String(event._id) === String(form.event))) {
      throw new Error("Please select a valid event.");
    }

    if (!form.title.trim()) {
      throw new Error(
        "Activity title is required."
      );
    }

    if (!categories.includes(form.category)) {
      throw new Error(
        "Invalid score category."
      );
    }

    const numericFields = [
      "marks",
      "maxMarks",
      "position",
      "points"
    ];

    for (const key of numericFields) {
      const value = form[key];

      if (
        value !== "" &&
        !Number.isFinite(Number(value))
      ) {
        throw new Error(
          `Invalid number for ${key}.`
        );
      }
    }

    if (
      form.marks !== "" &&
      Number(form.marks) < 0
    ) {
      throw new Error(
        "Marks cannot be negative."
      );
    }

    if (
      form.maxMarks !== "" &&
      Number(form.maxMarks) <= 0
    ) {
      throw new Error(
        "Maximum marks must be greater than zero."
      );
    }

    if (
      form.marks !== "" &&
      form.maxMarks !== "" &&
      Number(form.marks) >
        Number(form.maxMarks)
    ) {
      throw new Error(
        "Marks cannot exceed maximum marks."
      );
    }

    if (
      form.position !== "" &&
      (
        Number(form.position) < 1 ||
        !Number.isInteger(Number(form.position))
      )
    ) {
      throw new Error(
        "Position must be a positive whole number."
      );
    }
  };

  // ========================================
  // SAVE SCORE ONLINE OR OFFLINE
  // ========================================

  const saveScore = async event => {
    event.preventDefault();
    if (savingRef.current) return;
    savingRef.current = true;
    setSaving(true);
    setError("");
    setNotice("");
    try {
      if (!user || !ready || loading) throw new Error("Checkpoint data is not ready.");
      validateScore();
      const payload = {
        ...form,
        title: form.title.trim(),
        description: form.description.trim()
      };
      const saveOffline = !navigator.onLine || offlineSession || usingOfflineData;
      if (editing) {
        if (saveOffline) throw new Error("Editing existing scores requires internet.");
        await api.patch(`/admin/scores/${editing}`, payload, { timeout: 20000 });
        setNotice("Score updated successfully.");
      } else {
        await queueScore(user, payload);
        setNotice(saveOffline
          ? "Score saved offline. Waiting for connection."
          : "Score saved locally. Waiting for server confirmation.");
        window.dispatchEvent(new Event("offline-queue-changed"));
      }
      setModal(false);
      setEditing(null);
      setForm({ ...blankScore });
      if (editing) await load();
      else await loadPending();
    } catch (err) {
      if (editing && err.isAxiosError && (!err.response || err.response.status >= 500)) {
        setError("The server could not confirm this update. Refresh before retrying.");
      } else {
        fail(err);
      }
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  };

  // ========================================
  // DELETE ONLINE SCORE
  // ========================================

  const removeScore = async score => {
    if (offline || !navigator.onLine) {
      setError(
        "Deleting existing scores requires internet."
      );

      return;
    }

    if (savingRef.current) return;

    if (
      !window.confirm(
        `Delete the score record "${score.title}"?`
      )
    ) {
      return;
    }

    savingRef.current = true;
    setSaving(true);
    setError("");

    try {
      await api.delete(
        `/admin/scores/${score._id}`,
        { timeout: 20000 }
      );

      setNotice(
        "Score record deleted successfully."
      );

      await load();

    } catch (err) {
      fail(err);

    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  };

  // ========================================
  // REMOVE PENDING LOCAL SCORE
  // ========================================

  // ========================================
  // HELPERS
  // ========================================

  const getSchoolName = id =>
    schools.find(
      school =>
        String(school._id) === String(id)
    )?.schoolName || "Unknown school";

  const getEventName = id =>
    events.find(
      event =>
        String(event._id) === String(id)
    )?.name || "No event";

  const updateForm = (key, value) => {
    setForm(current => ({
      ...current,
      [key]: value
    }));
  };

  const navigation = [
    {
      id: "scores",
      title: "Points & marks",
      icon: Medal
    },
    {
      id: "rankings",
      title: "Rankings",
      icon: TrendingUp
    },
    {
      id: "pending",
      title: "Pending scores",
      icon: Database
    }
  ];

  // ========================================
  // DASHBOARD
  // ========================================

  return (
    <Shell admin>

      <main className="mx-auto grid w-[95%] max-w-[1500px] items-start gap-6 py-6 lg:grid-cols-[240px_minmax(0,1fr)]">

        {/* ================= SIDEBAR ================= */}

        <aside className="rounded-2xl bg-scout-primary p-4 text-white lg:sticky lg:top-24">

          <div className="flex items-center gap-3 px-2 py-3">

            <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-scout-accent/10 text-scout-accent">

              <ShieldCheck size={23} />

            </div>

            <div>

              <p className="text-sm font-bold">
                SCOUT HIKE
              </p>

              <p className="mt-1 text-[10px] tracking-widest text-white/50">
                CHECKPOINT ADMIN
              </p>

            </div>

          </div>

          <div className="my-4 h-px bg-white/10" />

          <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-widest text-scout-accent">
            Checkpoint management
          </p>

          <nav className="grid gap-2 sm:grid-cols-3 lg:grid-cols-1">

            {navigation.map(item => {
              const Icon = item.icon;

              return (
                <button
                  type="button"
                  key={item.id}
                  onClick={() => setTab(item.id)}
                  className={`
                    flex cursor-pointer items-center
                    gap-3 rounded-xl px-3 py-3
                    text-left text-sm font-medium
                    transition-colors

                    ${
                      tab === item.id
                        ? "bg-scout-accent/15 text-scout-accent"
                        : "text-white/70 hover:bg-white/10 hover:text-white"
                    }
                  `}
                >

                  <Icon
                    size={18}
                    className="shrink-0"
                  />

                  <span className="flex-1">
                    {item.title}
                  </span>

                  {item.id === "pending" &&
                    pendingRecords.length > 0 && (
                      <span className="rounded-full bg-scout-accent px-2 py-0.5 text-xs font-bold text-scout-primary">

                        {pendingRecords.length}

                      </span>
                    )}

                </button>
              );
            })}

          </nav>

          {/* CONNECTION STATUS */}

          <div className="mt-6 rounded-xl border border-white/10 bg-white/5 p-4">

            <div className="flex items-center gap-2">

              {offline ? (
                <WifiOff
                  size={17}
                  className="text-amber-400"
                />
              ) : (
                <Wifi
                  size={17}
                  className="text-green-400"
                />
              )}

              <span
                className={`text-sm font-bold ${
                  offline
                    ? "text-amber-400"
                    : "text-green-400"
                }`}
              >

                {offline
                  ? "Offline mode"
                  : "Online mode"}

              </span>

            </div>

            <p className="mt-2 text-xs leading-5 text-white/50">

              {offline
                ? "New scores can be stored locally."
                : "Network connection available."}

            </p>

          </div>

        </aside>

        {/* ================= CONTENT ================= */}

        <section className="min-w-0 space-y-5">

          {/* HEADER */}

          <header className="flex flex-wrap items-center justify-between gap-4">

            <div>

              <p className="text-xs font-bold uppercase tracking-widest text-scout-golden">
                ST. SERVATIUS' COLLEGE / CHECKPOINTS
              </p>

              <h1 className="mt-2 text-2xl font-bold text-scout-primary sm:text-3xl">

                {tab === "scores"
                  ? "Points & marks"
                  : tab === "rankings"
                    ? "School rankings"
                    : "Pending offline scores"}

              </h1>

              <p className="mt-1 text-sm text-scout-muted">
                Manage checkpoint assessments and competition points.
              </p>

            </div>

            <button
              type="button"
              disabled={loading || saving}
              className={secondaryButton}
              onClick={() => {
                load();
                loadPending();
              }}
            >

              <RefreshCw
                size={16}
                className={
                  loading ? "animate-spin" : ""
                }
              />

              {loading ? "Loading..." : "Refresh"}

            </button>

          </header>

          {/* ================= STATISTICS ================= */}

          <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">

            {[
              {
                title: "Schools",
                value: schools.length,
                icon: ShieldCheck
              },
              {
                title: "Events",
                value: events.length,
                icon: Medal
              },
              {
                title: "Server scores",
                value: offline ? "—" : scores.length,
                icon: CheckCircle2
              },
              {
                title: "Pending scores",
                value: pendingRecords.length,
                icon: Clock
              }
            ].map(item => {
              const Icon = item.icon;

              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-scout-border bg-white p-4 shadow-sm"
                >

                  <div className="flex items-center justify-between gap-2">

                    <span className="text-xs font-medium text-scout-muted">

                      {item.title}

                    </span>

                    <Icon
                      size={18}
                      className="text-scout-golden"
                    />

                  </div>

                  <p className="mt-3 text-3xl font-bold text-scout-primary">

                    {item.value}

                  </p>

                </div>
              );
            })}

          </div>

          {/* ================= OFFLINE PREPARATION ================= */}

          <OfflinePreparation />

          {/* ================= OFFLINE WARNING ================= */}

          {offline && (
            <div className="flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-amber-900">

              <WifiOff
                size={22}
                className="mt-0.5 shrink-0"
              />

              <div>

                <p className="font-bold">
                  Offline mode active
                </p>

                <p className="mt-1 text-sm leading-6">

                  New scores will be saved on this
                  device. Live rankings, editing
                  and deleting server records
                  require an internet connection.

                </p>

                {lastDownloaded && (
                  <p className="mt-2 text-xs">

                    Reference data downloaded:{" "}

                    {new Date(
                      lastDownloaded
                    ).toLocaleString()}

                  </p>
                )}

              </div>

            </div>
          )}

          {/* ================= ALERTS ================= */}

          {error && (
            <div
              role="alert"
              className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
            >

              <AlertTriangle
                size={20}
                className="shrink-0"
              />

              <span className="flex-1">
                {error}
              </span>

              <button
                type="button"
                onClick={() => setError("")}
                aria-label="Dismiss error"
              >

                <X size={17} />

              </button>

            </div>
          )}

          {notice && (
            <div
              role="status"
              className="flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800"
            >

              <CheckCircle2
                size={20}
                className="shrink-0"
              />

              <span className="flex-1">
                {notice}
              </span>

              <button
                type="button"
                onClick={() => setNotice("")}
                aria-label="Dismiss message"
              >

                <X size={17} />

              </button>

            </div>
          )}

          {/* ================= SCORES ================= */}

          {tab === "scores" && (
            <section className={cardClass}>

              <div className="mb-6 flex flex-wrap items-center justify-between gap-4">

                <div>

                  <p className="text-xs font-bold uppercase tracking-widest text-scout-golden">
                    SCORING CENTRE
                  </p>

                  <h2 className="mt-2 text-xl font-bold text-scout-primary">
                    Checkpoint score records
                  </h2>

                </div>

                <button
                  type="button"
                  disabled={
                    loading ||
                    saving ||
                    !ready ||
                    !schools.length
                  }
                  className={primaryButton}
                  onClick={() => openScore()}
                >

                  <Plus size={17} />

                  {offline
                    ? "Award points offline"
                    : "Award points"}

                </button>

              </div>

              {pendingRecords.length > 0 && (
                <button
                  type="button"
                  onClick={() => setTab("pending")}
                  className="mb-5 flex w-full cursor-pointer items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-left text-sm text-amber-900 hover:bg-amber-100"
                >

                  <Database
                    size={20}
                    className="shrink-0"
                  />

                  <span className="flex-1">

                    <strong>
                      {pendingRecords.length} pending score records
                    </strong>

                    <span className="mt-1 block text-xs">
                      View locally saved scores.
                    </span>

                  </span>

                </button>
              )}

              {offline ? (
                <div className="rounded-xl border border-dashed border-scout-border py-12 text-center">

                  <WifiOff
                    size={35}
                    className="mx-auto text-scout-muted"
                  />

                  <h3 className="mt-4 font-bold text-scout-primary">
                    Server scores unavailable
                  </h3>

                  <p className="mx-auto mt-2 max-w-sm px-4 text-sm text-scout-muted">

                    You can create new offline
                    scores using downloaded
                    school and event data.

                  </p>

                </div>
              ) : (
                <>

                  <p className="mb-4 text-sm text-scout-muted">

                    {scores.length} score records

                  </p>

                  <div className="overflow-x-auto rounded-xl border border-scout-border">

                    <table className={tableClass}>

                      <thead>
                        <tr>
                          <th>School</th>
                          <th>Activity</th>
                          <th>Category</th>
                          <th>Marks</th>
                          <th>Position</th>
                          <th>Points</th>
                          <th>Actions</th>
                        </tr>
                      </thead>

                      <tbody>

                        {scores.map(score => (
                          <tr
                            key={score._id}
                            className="transition-colors hover:bg-scout-surface/50"
                          >

                            <td className="font-bold text-scout-primary">

                              {score.school?.schoolName ||
                                getSchoolName(score.school)}

                            </td>

                            <td>

                              <p className="font-medium">
                                {score.title}
                              </p>

                              <p className="mt-1 text-xs text-scout-muted">

                                {score.event?.name ||
                                  score.description ||
                                  ""}

                              </p>

                            </td>

                            <td>

                              <span className="rounded-full bg-scout-surface px-3 py-1 text-xs font-medium">

                                {score.category}

                              </span>

                            </td>

                            <td>

                              {score.marks ?? "—"}

                              {score.maxMarks
                                ? ` / ${score.maxMarks}`
                                : ""}

                            </td>

                            <td>
                              {score.position || "—"}
                            </td>

                            <td>

                              <span
                                className={`font-bold ${
                                  Number(score.points) < 0
                                    ? "text-red-700"
                                    : "text-green-700"
                                }`}
                              >

                                {score.points}

                              </span>

                            </td>

                            <td>

                              <div className="flex items-center gap-2">

                                <button
                                  type="button"
                                  disabled={saving || loading}
                                  title="Edit score"
                                  aria-label="Edit score"
                                  onClick={() => openScore(score)}
                                  className="rounded-lg bg-scout-surface p-2.5 text-scout-primary hover:bg-scout-border disabled:opacity-50"
                                >

                                  <Pencil size={15} />

                                </button>

                                <button
                                  type="button"
                                  disabled={saving || loading}
                                  title="Delete score"
                                  aria-label="Delete score"
                                  onClick={() => removeScore(score)}
                                  className="rounded-lg bg-red-50 p-2.5 text-red-700 hover:bg-red-100 disabled:opacity-50"
                                >

                                  <Trash2 size={15} />

                                </button>

                              </div>

                            </td>

                          </tr>
                        ))}

                        {!scores.length && (
                          <tr>

                            <td
                              colSpan="7"
                              className="text-center text-scout-muted"
                            >

                              {loading
                                ? "Loading scores..."
                                : "No score records available."}

                            </td>

                          </tr>
                        )}

                      </tbody>

                    </table>

                  </div>

                </>
              )}

            </section>
          )}

          {/* ================= PENDING OFFLINE SCORES ================= */}

          {tab === "pending" && (
            <section className={cardClass}>

              <div className="mb-6 flex flex-wrap items-center justify-between gap-4">

                <div>

                  <p className="text-xs font-bold uppercase tracking-widest text-scout-golden">
                    LOCAL STORAGE
                  </p>

                  <h2 className="mt-2 text-xl font-bold text-scout-primary">
                    Pending offline scores
                  </h2>

                  <p className="mt-2 text-sm text-scout-muted">
                    Records saved on this device.
                  </p>

                </div>

                <span className="rounded-full bg-amber-100 px-4 py-2 text-sm font-bold text-amber-800">

                  {pendingRecords.length} pending

                </span>

              </div>

              <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900">

                These scores have not been uploaded
                to the central database and are not
                included in official rankings.
                Uploads depend on the synchronisation service.
                Failed uploads require administrator review.

              </div>

              {pendingRecords.length ? (
                <div className="grid gap-4 md:grid-cols-2">

                  {pendingRecords.map(record => (
                    <article
                      key={record.id}
                      className="rounded-2xl border border-scout-border bg-scout-surface p-5"
                    >

                      <div className="flex items-start justify-between gap-3">

                        <span className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-bold ${record.status === "failed" ? "bg-red-100 text-red-800" : "bg-amber-100 text-amber-800"}`}>
                          {record.status === "failed" ? <AlertTriangle size={13} /> : <Clock size={13} />}
                          {record.status === "failed" ? "Upload failed" : record.status === "syncing" ? "Uploading" : "Pending sync"}
                        </span>

                        <span className="text-xs text-scout-muted">Retained until reviewed</span>

                      </div>

                      <h3 className="mt-4 text-lg font-bold text-scout-primary">

                        {record.payload.title}

                      </h3>
                      {record.lastError && <p className="mt-3 rounded-xl bg-red-50 p-3 text-xs text-red-700">{record.lastError} · Attempts: {record.attempts || 0}</p>}

                      <p className="mt-1 text-sm font-medium text-scout-secondary">

                        {getSchoolName(
                          record.payload.school
                        )}

                      </p>

                      <p className="mt-1 text-xs text-scout-muted">

                        {getEventName(
                          record.payload.event
                        )}

                      </p>

                      <div className="mt-5 grid grid-cols-3 gap-2">

                        {[
                          {
                            label: "Marks",
                            value:
                              record.payload.marks === ""
                                ? "—"
                                : record.payload.marks ?? "—"
                          },
                          {
                            label: "Position",
                            value:
                              record.payload.position || "—"
                          },
                          {
                            label: "Manual points",
                            value:
                              record.payload.points ?? 0
                          }
                        ].map(item => (
                          <div
                            key={item.label}
                            className="rounded-xl border border-scout-border/60 bg-white p-3 text-center"
                          >

                            <p className="text-[10px] text-scout-muted">

                              {item.label}

                            </p>

                            <p className="mt-1 text-lg font-bold text-scout-primary">

                              {item.value}

                            </p>

                          </div>
                        ))}

                      </div>

                      <div className="mt-4 border-t border-scout-border pt-4">

                        <p className="text-xs text-scout-muted">

                          Saved locally:{" "}

                          {new Date(
                            record.createdAt
                          ).toLocaleString()}

                        </p>

                        <p className="mt-2 break-all text-[10px] text-scout-muted">

                          Record ID: {record.id}

                        </p>

                      </div>

                    </article>
                  ))}

                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-scout-border py-14 text-center">

                  <Database
                    size={40}
                    className="mx-auto text-scout-golden"
                  />

                  <h3 className="mt-4 font-bold text-scout-primary">
                    No pending records
                  </h3>

                  <p className="mt-2 text-sm text-scout-muted">
                    Offline scores will appear here.
                  </p>

                </div>
              )}

            </section>
          )}

          {/* ================= RANKINGS ================= */}

          {tab === "rankings" && (
            <section className={cardClass}>

              <div className="mb-6 flex flex-wrap items-center justify-between gap-4">

                <div>

                  <p className="text-xs font-bold uppercase tracking-widest text-scout-golden">
                    LIVE LEADERBOARD
                  </p>

                  <h2 className="mt-2 text-xl font-bold text-scout-primary">
                    School rankings
                  </h2>

                </div>

                <select
                  className={`${fieldClass} sm:w-48`}
                  disabled={offline || loading}
                  value={categoryFilter}
                  onChange={event =>
                    setCategoryFilter(
                      event.target.value
                    )
                  }
                >

                  <option>Overall</option>

                  {categories.map(category => (
                    <option key={category}>
                      {category}
                    </option>
                  ))}

                </select>

              </div>

              {offline ? (
                <div className="rounded-xl border border-dashed border-scout-border py-14 text-center">

                  <WifiOff
                    size={40}
                    className="mx-auto text-scout-muted"
                  />

                  <h3 className="mt-4 font-bold text-scout-primary">
                    Live rankings unavailable
                  </h3>

                  <p className="mt-2 px-4 text-sm text-scout-muted">

                    Connect to the internet to
                    retrieve the official leaderboard.

                  </p>

                </div>
              ) : (
                <>

                  <p className="mb-5 text-sm text-scout-muted">

                    Rankings are calculated from
                    confirmed server score records.

                  </p>

                  <div className="overflow-x-auto rounded-xl border border-scout-border">

                    <table className={tableClass}>

                      <thead>

                        <tr>
                          <th>Rank</th>
                          <th>School</th>
                          <th>District</th>
                          <th>Score entries</th>
                          <th>Total points</th>
                        </tr>

                      </thead>

                      <tbody>

                        {leaderboard.map(row => (
                          <tr
                            key={row.schoolId}
                            className="hover:bg-scout-surface/50"
                          >

                            <td>

                              <span
                                className={`
                                  inline-flex min-w-10
                                  items-center justify-center
                                  rounded-lg px-3 py-2
                                  font-bold

                                  ${
                                    row.rank === 1
                                      ? "bg-amber-100 text-amber-800"
                                      : row.rank === 2
                                        ? "bg-gray-100 text-gray-700"
                                        : row.rank === 3
                                          ? "bg-orange-100 text-orange-800"
                                          : "bg-scout-surface text-scout-primary"
                                  }
                                `}
                              >

                                #{row.rank}

                              </span>

                            </td>

                            <td className="font-bold text-scout-primary">

                              {row.schoolName}

                            </td>

                            <td>
                              {row.district || "—"}
                            </td>

                            <td>
                              {row.scoreEntries}
                            </td>

                            <td className="font-bold text-green-700">

                              {row.points?.toLocaleString()}

                            </td>

                          </tr>
                        ))}

                        {!leaderboard.length && (
                          <tr>

                            <td
                              colSpan="5"
                              className="text-center text-scout-muted"
                            >

                              {loading
                                ? "Loading rankings..."
                                : "No rankings available."}

                            </td>

                          </tr>
                        )}

                      </tbody>

                    </table>

                  </div>

                </>
              )}

            </section>
          )}

          {/* ================= LOADING ================= */}

          {loading && (
            <div className="flex items-center justify-center gap-3 rounded-xl border border-scout-border bg-white p-5 text-sm text-scout-muted">

              <RefreshCw
                size={18}
                className="animate-spin"
              />

              Loading checkpoint data...

            </div>
          )}

        </section>

      </main>

      {/* ================= SCORE MODAL ================= */}

      {modal && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center overflow-y-auto bg-black/60 p-3 backdrop-blur-sm sm:p-6">

          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="score-modal-title"
            className="max-h-[92dvh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-scout-border bg-white shadow-2xl"
          >

            {/* MODAL HEADER */}

            <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-scout-border bg-white p-5 sm:p-6">

              <div>

                <p className="text-xs font-bold uppercase tracking-widest text-scout-golden">
                  CHECKPOINT SCORING
                </p>

                <h2
                  id="score-modal-title"
                  className="mt-1 text-xl font-bold text-scout-primary"
                >

                  {editing
                    ? "Edit score"
                    : "Award points / enter marks"}

                </h2>

              </div>

              <button
                type="button"
                disabled={saving}
                onClick={closeModal}
                aria-label="Close score form"
                className="rounded-xl bg-scout-surface p-3 text-scout-primary hover:bg-scout-border disabled:opacity-50"
              >

                <X size={20} />

              </button>

            </div>

            <form
              className="grid grid-cols-1 gap-5 p-5 sm:grid-cols-2 sm:p-6"
              onSubmit={saveScore}
            >

              {/* OFFLINE NOTICE */}

              {offline && (
                <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 sm:col-span-2">

                  <WifiOff
                    size={20}
                    className="shrink-0"
                  />

                  <div>

                    <p className="font-bold">
                      Saving offline
                    </p>

                    <p className="mt-1 text-xs leading-5">

                      This record will be stored on
                      your device until it can be
                      uploaded to the server.

                    </p>

                  </div>

                </div>
              )}

              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 sm:col-span-2"
                >

                  {error}

                </div>
              )}

              {/* SCHOOL */}

              <label className="grid gap-2 text-sm font-semibold text-scout-primary">

                <span>School *</span>

                <select
                  required
                  disabled={saving}
                  className={fieldClass}
                  value={form.school}
                  onChange={event =>
                    updateForm(
                      "school",
                      event.target.value
                    )
                  }
                >

                  <option value="">
                    Choose school
                  </option>

                  {schools.map(school => (
                    <option
                      key={school._id}
                      value={school._id}
                    >

                      {school.schoolName}

                    </option>
                  ))}

                </select>

              </label>

              {/* EVENT */}

              <label className="grid gap-2 text-sm font-semibold text-scout-primary">

                <span>Event</span>

                <select
                  disabled={saving}
                  className={fieldClass}
                  value={form.event}
                  onChange={event => {
                    const selected = events.find(
                      item =>
                        item._id === event.target.value
                    );

                    setForm(current => ({
                      ...current,
                      event: event.target.value,
                      category:
                        selected?.category ||
                        current.category
                    }));
                  }}
                >

                  <option value="">
                    No event
                  </option>

                  {events.map(event => (
                    <option
                      key={event._id}
                      value={event._id}
                    >

                      {event.name}

                    </option>
                  ))}

                </select>

              </label>

              {/* CATEGORY */}

              <label className="grid gap-2 text-sm font-semibold text-scout-primary">

                <span>Category</span>

                <select
                  disabled={saving}
                  className={fieldClass}
                  value={form.category}
                  onChange={event =>
                    updateForm(
                      "category",
                      event.target.value
                    )
                  }
                >

                  {categories.map(category => (
                    <option key={category}>
                      {category}
                    </option>
                  ))}

                </select>

              </label>

              {/* SCORE FIELDS */}

              {[
                [
                  "Activity / result title *",
                  "title",
                  "text"
                ],
                [
                  "Marks achieved",
                  "marks",
                  "number"
                ],
                [
                  "Maximum marks",
                  "maxMarks",
                  "number"
                ],
                [
                  "Position",
                  "position",
                  "number"
                ],
                [
                  "Manual points",
                  "points",
                  "number"
                ],
                [
                  "Evidence URL",
                  "evidenceUrl",
                  "url"
                ]
              ].map(([label, key, type]) => (
                <label
                  key={key}
                  className="grid gap-2 text-sm font-semibold text-scout-primary"
                >

                  <span>{label}</span>

                  <input
                    type={type}
                    required={key === "title"}
                    disabled={saving}
                    className={fieldClass}
                    value={form[key] ?? ""}
                    min={
                      key === "position"
                        ? 1
                        : key === "marks"
                          ? 0
                          : undefined
                    }
                    step={
                      type === "number"
                        ? key === "position"
                          ? "1"
                          : "any"
                        : undefined
                    }
                    onChange={event =>
                      updateForm(
                        key,
                        event.target.value
                      )
                    }
                  />

                </label>
              ))}

              {/* DESCRIPTION */}

              <label className="grid gap-2 text-sm font-semibold text-scout-primary sm:col-span-2">

                <span>Description / reason</span>

                <textarea
                  rows="4"
                  disabled={saving}
                  className={`${fieldClass} resize-y`}
                  value={form.description}
                  onChange={event =>
                    updateForm(
                      "description",
                      event.target.value
                    )
                  }
                />

              </label>

              {/* SCORING INFORMATION */}

              <div className="rounded-xl bg-scout-surface p-4 text-sm leading-6 text-scout-muted sm:col-span-2">

                Position-based event scoring uses
                the event's configured points.

                Otherwise, the manual points value
                is used. Negative points can be
                entered for penalties.

                {offline && (
                  <p className="mt-2 font-semibold text-amber-700">

                    Final points will be determined
                    by the server after
                    synchronisation.

                  </p>
                )}

              </div>

              {/* MODAL ACTIONS */}

              <div className="flex flex-wrap justify-end gap-3 border-t border-scout-border pt-5 sm:col-span-2">

                <button
                  type="button"
                  disabled={saving}
                  className={secondaryButton}
                  onClick={closeModal}
                >

                  Cancel

                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className={primaryButton}
                >

                  {saving ? (
                    <RefreshCw
                      size={17}
                      className="animate-spin"
                    />
                  ) : offline ? (
                    <Database size={17} />
                  ) : (
                    <Save size={17} />
                  )}

                  {saving
                    ? "Saving..."
                    : offline
                      ? "Save offline"
                      : "Save score"}

                </button>

              </div>

            </form>

          </section>

        </div>
      )}

    </Shell>
  );
}