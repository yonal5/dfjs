
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ShieldCheck, LayoutDashboard, School, Users, Trophy, Medal, Award,
  CalendarDays, ClipboardList, History, Plus, Search, RefreshCw,
  Trash2, Pencil, Download, X, Check, Power, FileText, TrendingUp
} from "lucide-react";

import api from "../api";
import Shell from "../components/Shell";

const sections = [
  ["overview", "Overview", LayoutDashboard],
  ["schools", "Schools", School],
  ["participants", "Participants", Users],
  ["events", "Sports & events", Trophy],
  ["scores", "Points & marks", Medal],
  ["rankings", "Rankings", TrendingUp],
  ["certificates", "Certificates", Award],
  ["reports", "Reports", ClipboardList],
  ["activity", "Activity log", History]
];

const blankSchool = {
  schoolName: "",
  email: "",
  password: "",
  schoolAddress: "",
  district: "",
  schoolPhone: "",
  scoutGroup: "",
  participantCount: 0,
  leaderCount: 0,
  otherAdultCount: 0,
  guardianName: "",
  guardianPhone: "",
  guardianEmail: "",
  guardianRole: "",
  contactPersonName: "",
  contactPersonPhone: "",
  contactPersonPosition: "",
  notes: "",
  status: "Draft"
};

const blankParticipant = {
  school: "",
  fullName: "",
  scoutRank: "",
  age: "",
  gender: "",
  mobileNumber: "",
  guardianName: "",
  guardianPhone: "",
  notes: "",
  reviewStatus: "Pending",
  eligibilityStatus: "Pending review"
};

const blankEvent = {
  name: "",
  category: "Sports",
  description: "",
  date: "",
  location: "",
  scoringMode: "both",
  first: 100,
  second: 75,
  third: 50,
  isActive: true
};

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

const blankCertificate = {
  recipientType: "school",
  school: "",
  participant: "",
  title: "",
  certificateNumber: "",
  issuedDate: new Date().toISOString().slice(0, 10),
  description: "",
  fileUrl: "",
  pointsAwarded: 0
};

const inputClass =
  "w-full min-w-0 rounded-xl border border-scout-border bg-scout-background px-3.5 py-3 text-xs text-scout-secondary outline-none transition placeholder:text-scout-muted/60 focus:border-scout-golden focus:ring-2 focus:ring-scout-golden/20";

const buttonPrimary =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-scout-accent px-4 py-3 text-xs font-bold text-scout-secondary shadow-sm transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-50";

const buttonSecondary =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-scout-border bg-scout-surface px-4 py-3 text-xs font-semibold text-scout-brown transition hover:bg-scout-background";

const actionButton =
  "grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-scout-border bg-scout-surface text-scout-brown transition hover:border-scout-golden hover:text-scout-secondary";

const dangerButton =
  "grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-[#ecd8d2] bg-[#fff8f6] text-[#a45143] transition hover:bg-[#f7e5e1]";

function Field({ label, children, wide = false }) {
  return (
    <label className={`grid min-w-0 gap-2 ${wide ? "sm:col-span-2" : ""}`}>
      <span className="text-[11px] font-bold text-scout-brown">
        {label}
      </span>
      {children}
    </label>
  );
}

function Input({
  label,
  value,
  onChange,
  type = "text",
  wide = false,
  ...props
}) {
  return (
    <Field label={label} wide={wide}>
      <input
        className={inputClass}
        type={type}
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
        {...props}
      />
    </Field>
  );
}

function SelectField({ label, value, onChange, options, wide = false }) {
  return (
    <Field label={label} wide={wide}>
      <select
        className={inputClass}
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
      >
        {options.map((option) => (
          <option key={option[0]} value={option[0]}>
            {option[1]}
          </option>
        ))}
      </select>
    </Field>
  );
}

function TextArea({ label, value, onChange }) {
  return (
    <Field label={label} wide>
      <textarea
        className={`${inputClass} min-h-24 resize-y`}
        rows={3}
        value={value || ""}
        onChange={(e) => onChange(e.target.value)}
      />
    </Field>
  );
}

function Modal({ title, onClose, children }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#141A14]/70 p-3 backdrop-blur-sm sm:p-6"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <section className="my-auto max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-scout-border bg-scout-surface p-5 shadow-2xl sm:p-7">
        <div className="mb-6 flex items-center justify-between gap-4 border-b border-scout-border pb-5">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[2px] text-scout-golden">
              Scout Hike Management
            </p>
            <h2 className="mt-2 font-serif text-2xl font-semibold text-scout-secondary">
              {title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-scout-border text-scout-muted transition hover:bg-scout-background hover:text-scout-secondary"
          >
            <X size={19} />
          </button>
        </div>

        {children}
      </section>
    </div>
  );
}

function FormActions({ onClose, label }) {
  return (
    <div className="flex flex-col-reverse gap-3 border-t border-scout-border pt-5 sm:col-span-2 sm:flex-row sm:justify-end">
      <button
        type="button"
        className={buttonSecondary}
        onClick={onClose}
      >
        Cancel
      </button>

      <button type="submit" className={buttonPrimary}>
        <Check size={15} />
        {label}
      </button>
    </div>
  );
}

function SectionHeading({ eyebrow, title, children }) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
      <div>
        <p className="text-[10px] font-bold uppercase tracking-[2px] text-scout-golden">
          {eyebrow}
        </p>
        <h2 className="mt-2 font-serif text-2xl font-semibold text-scout-secondary">
          {title}
        </h2>
      </div>
      {children}
    </div>
  );
}

function EmptyState({ children }) {
  return (
    <div className="flex min-h-36 flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-scout-border bg-scout-background/60 px-5 py-8 text-center">
      <ClipboardList size={24} className="text-scout-muted" />
      <p className="text-xs text-scout-muted">{children}</p>
    </div>
  );
}

function SearchBox({ value, onChange, placeholder }) {
  return (
    <div className="flex w-full max-w-sm items-center gap-2 rounded-xl border border-scout-border bg-scout-background px-3.5">
      <Search size={16} className="shrink-0 text-scout-muted" />
      <input
        className="w-full min-w-0 bg-transparent py-3 text-xs text-scout-secondary outline-none placeholder:text-scout-muted"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}

function StatusPill({ children, type = "default" }) {
  const styles = {
    success: "bg-[#e5ede4] text-[#356343]",
    danger: "bg-[#f7e5e1] text-[#a45143]",
    warning: "bg-[#f5ecd9] text-[#92702d]",
    default: "bg-scout-background text-scout-brown"
  };

  return (
    <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-[9px] font-semibold ${styles[type] || styles.default}`}>
      {children}
    </span>
  );
}

export default function AdminDashboard() {
  const [section, setSection] = useState("overview");

  const [stats, setStats] = useState({});
  const [schools, setSchools] = useState([]);
  const [participants, setParticipants] = useState([]);
  const [events, setEvents] = useState([]);
  const [scores, setScores] = useState([]);
  const [certificates, setCertificates] = useState([]);
  const [activities, setActivities] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);

  const [rankCategory, setRankCategory] = useState("Overall");
  const [search, setSearch] = useState("");

  const [busy, setBusy] = useState(false);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [modal, setModal] = useState("");
  const [editing, setEditing] = useState(null);

  const [schoolForm, setSchoolForm] = useState(blankSchool);
  const [participantForm, setParticipantForm] = useState(blankParticipant);
  const [eventForm, setEventForm] = useState(blankEvent);
  const [scoreForm, setScoreForm] = useState(blankScore);
  const [certificateForm, setCertificateForm] = useState(blankCertificate);

  const load = useCallback(async () => {
    setBusy(true);
    setError("");

    try {
      const [
        dashboardResponse,
        schoolsResponse,
        participantsResponse,
        eventsResponse,
        scoresResponse,
        certificatesResponse,
        activityResponse,
        rankingResponse
      ] = await Promise.all([
        api.get("/admin/dashboard"),
        api.get("/admin/clients"),
        api.get("/admin/participants"),
        api.get("/admin/events"),
        api.get("/admin/scores"),
        api.get("/admin/certificates"),
        api.get("/admin/activity"),
        api.get(
          `/admin/leaderboard${
            rankCategory === "Overall"
              ? ""
              : `?category=${encodeURIComponent(rankCategory)}`
          }`
        )
      ]);

      setStats(dashboardResponse.data.stats || {});
      setSchools(schoolsResponse.data.profiles || []);
      setParticipants(participantsResponse.data.participants || []);
      setEvents(eventsResponse.data.events || []);
      setScores(scoresResponse.data.scores || []);
      setCertificates(certificatesResponse.data.certificates || []);
      setActivities(activityResponse.data.activities || []);
      setLeaderboard(rankingResponse.data.leaderboard || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Could not load admin data. Check your connection and admin access."
      );
    } finally {
      setBusy(false);
    }
  }, [rankCategory]);

  useEffect(() => {
    load();
  }, [load]);

  const filteredSchools = useMemo(() => {
    const query = search.toLowerCase();

    return schools.filter((school) =>
      [
        school.schoolName,
        school.user?.email,
        school.district,
        school.guardianName
      ]
        .join(" ")
        .toLowerCase()
        .includes(query)
    );
  }, [schools, search]);

  const filteredParticipants = useMemo(() => {
    const query = search.toLowerCase();

    return participants.filter((participant) =>
      [
        participant.fullName,
        participant.school?.schoolName,
        participant.scoutRank,
        participant.guardianName
      ]
        .join(" ")
        .toLowerCase()
        .includes(query)
    );
  }, [participants, search]);

  const message = (text) => {
    setNotice(text);
    setError("");
  };

  const fail = (err) => {
    setError(
      err.response?.data?.message ||
      "That action could not be completed."
    );
    setNotice("");
  };

  const remove = async (url, label) => {
    if (!window.confirm(`Delete ${label}? This action cannot be undone.`)) {
      return;
    }

    try {
      await api.delete(url);
      message(`${label} deleted.`);
      await load();
    } catch (err) {
      fail(err);
    }
  };

  const openSchool = (school) => {
    setEditing(school?._id || null);

    setSchoolForm(
      school
        ? {
            ...blankSchool,
            ...school,
            email: school.user?.email || "",
            password: ""
          }
        : { ...blankSchool }
    );

    setModal("school");
  };

  const saveSchool = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      if (editing) {
        await api.patch(`/admin/clients/${editing}`, schoolForm);
        message("School and account details updated successfully.");
      } else {
        await api.post("/admin/clients", schoolForm);
        message("School account created successfully.");
      }

      setModal("");
      await load();
    } catch (err) {
      fail(err);
    } finally {
      setSaving(false);
    }
  };

  const openParticipant = (participant) => {
    setEditing(participant?._id || null);

    setParticipantForm(
      participant
        ? {
            ...blankParticipant,
            ...participant,
            school: participant.school?._id || participant.school || ""
          }
        : { ...blankParticipant }
    );

    setModal("participant");
  };

  const saveParticipant = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      if (editing) {
        await api.patch(`/admin/participants/${editing}`, participantForm);
      } else {
        await api.post("/admin/participants", participantForm);
      }

      setModal("");
      message("Participant saved successfully.");
      await load();
    } catch (err) {
      fail(err);
    } finally {
      setSaving(false);
    }
  };

  const openEvent = (event) => {
    setEditing(event?._id || null);

    const positionPoints = event?.positionPoints || {};

    setEventForm(
      event
        ? {
            ...blankEvent,
            ...event,
            date: event.date
              ? new Date(event.date).toISOString().slice(0, 10)
              : "",
            first: positionPoints["1"] ?? 100,
            second: positionPoints["2"] ?? 75,
            third: positionPoints["3"] ?? 50
          }
        : { ...blankEvent }
    );

    setModal("event");
  };

  const saveEvent = async (e) => {
    e.preventDefault();
    setSaving(true);

    const payload = {
      ...eventForm,
      positionPoints: {
        "1": Number(eventForm.first),
        "2": Number(eventForm.second),
        "3": Number(eventForm.third)
      }
    };

    delete payload.first;
    delete payload.second;
    delete payload.third;

    try {
      if (editing) {
        await api.patch(`/admin/events/${editing}`, payload);
      } else {
        await api.post("/admin/events", payload);
      }

      setModal("");
      message("Event saved successfully.");
      await load();
    } catch (err) {
      fail(err);
    } finally {
      setSaving(false);
    }
  };

  const openScore = (score) => {
    setEditing(score?._id || null);

    setScoreForm(
      score
        ? {
            ...blankScore,
            ...score,
            school: score.school?._id || "",
            event: score.event?._id || "",
            marks: score.marks ?? "",
            maxMarks: score.maxMarks ?? "",
            position: score.position ?? ""
          }
        : { ...blankScore }
    );

    setModal("score");
  };

  const saveScore = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      if (editing) {
        await api.patch(`/admin/scores/${editing}`, scoreForm);
      } else {
        await api.post("/admin/scores", scoreForm);
      }

      setModal("");
      message("Points and marks saved. Rankings have been updated.");
      await load();
    } catch (err) {
      fail(err);
    } finally {
      setSaving(false);
    }
  };

  const openCertificate = (certificate) => {
    setEditing(certificate?._id || null);

    setCertificateForm(
      certificate
        ? {
            ...blankCertificate,
            ...certificate,
            school: certificate.school?._id || "",
            participant: certificate.participant?._id || "",
            issuedDate: certificate.issuedDate
              ? new Date(certificate.issuedDate).toISOString().slice(0, 10)
              : ""
          }
        : { ...blankCertificate }
    );

    setModal("certificate");
  };

  const saveCertificate = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      if (editing) {
        await api.patch(`/admin/certificates/${editing}`, certificateForm);
      } else {
        await api.post("/admin/certificates", certificateForm);
      }

      setModal("");
      message("Certificate saved successfully.");
      await load();
    } catch (err) {
      fail(err);
    } finally {
      setSaving(false);
    }
  };

  const exportReport = async () => {
    try {
      const { data } = await api.get("/admin/export");

      const blob = new Blob(
        [JSON.stringify(data, null, 2)],
        { type: "application/json" }
      );

      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");

      anchor.href = url;
      anchor.download = `scout-hike-report-${new Date()
        .toISOString()
        .slice(0, 10)}.json`;

      anchor.click();
      URL.revokeObjectURL(url);

      message("Report exported successfully.");
    } catch (err) {
      fail(err);
    }
  };

  const currentSection = sections.find((item) => item[0] === section);
  const title = currentSection?.[1] || "Overview";

  const schoolOptions = schools.map((school) => [
    school._id,
    school.schoolName || "Unnamed school"
  ]);

  const participantOptions = participants
    .filter(
      (participant) =>
        !certificateForm.school ||
        (participant.school?._id || participant.school) === certificateForm.school
    )
    .map((participant) => [
      participant._id,
      participant.fullName
    ]);

  const updateSchool = (key, value) => {
    setSchoolForm((form) => ({ ...form, [key]: value }));
  };

  const updateParticipant = (key, value) => {
    setParticipantForm((form) => ({ ...form, [key]: value }));
  };

  const updateEvent = (key, value) => {
    setEventForm((form) => ({ ...form, [key]: value }));
  };

  const updateScore = (key, value) => {
    setScoreForm((form) => ({ ...form, [key]: value }));
  };

  const updateCertificate = (key, value) => {
    setCertificateForm((form) => ({ ...form, [key]: value }));
  };

  return (
    <Shell admin>
      <main className="mx-auto grid w-[96%] max-w-[1600px] grid-cols-1 items-start gap-6 py-7 max-lg:w-[94%] lg:grid-cols-[250px_minmax(0,1fr)]">

        {/* SIDEBAR */}
        <aside className="sticky top-4 flex min-h-[calc(100vh-150px)] flex-col rounded-2xl bg-scout-primary px-3 py-5 text-scout-surface shadow-lg max-lg:static max-lg:min-h-0">
          <div className="flex items-center gap-3 border-b border-white/10 px-3 pb-6 pt-2">
            <div className="grid h-11 w-11 place-items-center rounded-xl bg-white/10">
              <ShieldCheck size={24} className="text-scout-accent" />
            </div>

            <div>
              <p className="text-xs font-bold tracking-[1.5px]">
                SCOUT HIKE
              </p>
              <p className="mt-1 text-[9px] tracking-[2px] text-[#AD9C83]">
                ADMIN CONTROL
              </p>
            </div>
          </div>

          <p className="px-3 pb-3 pt-6 text-[9px] font-bold tracking-[2px] text-[#AD9C83]">
            MANAGEMENT
          </p>

          <nav className="flex flex-col gap-1 max-lg:flex-row max-lg:flex-wrap">
            {sections.map(([id, label, Icon]) => {
              const active = section === id;

              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    setSection(id);
                    setSearch("");
                    setNotice("");
                    setError("");
                  }}
                  className={`flex items-center gap-3 rounded-xl px-3 py-3.5 text-left text-xs font-medium transition ${
                    active
                      ? "bg-white/10 text-scout-surface shadow-[inset_3px_0_0_#d9a621]"
                      : "text-[#d7cdbd] hover:bg-white/10"
                  }`}
                >
                  <Icon size={17} />
                  <span>{label}</span>

                  {active && (
                    <span className="ml-auto h-1.5 w-1.5 rounded-full bg-scout-accent" />
                  )}
                </button>
              );
            })}
          </nav>

          <div className="mt-auto px-3 pb-2 pt-7 text-[9px] tracking-[1px] text-[#AD9C83] max-lg:hidden">
            <span className="mr-2 inline-block h-2 w-2 rounded-full bg-scout-accent" />
            DATABASE CONNECTED
          </div>
        </aside>

        {/* MAIN CONTENT */}
        <section className="min-w-0">

          {/* HEADER */}
          <header className="mb-6 flex items-center justify-between gap-4 max-sm:flex-col max-sm:items-stretch">
            <div>
              <p className="text-[10px] font-bold tracking-[2px] text-scout-golden">
                ST. SERVATIUS' COLLEGE / CONTROL ROOM <br/>
                The Creator - Yonal Manmitha Abeysinghe <br/>
                School registration number - 23213 <br/>
                Grade - 8-E to 9-E 
              </p>

              <h1 className="mt-2 font-serif text-3xl font-semibold text-scout-secondary sm:text-[38px]">
                {title}
              </h1>

              <p className="mt-1 text-xs text-scout-muted">
                Manage your Scout Hike programme.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <span className="hidden items-center gap-2 text-[9px] font-bold tracking-wide text-scout-golden sm:flex">
                <ShieldCheck size={16} />
                ADMIN ACCESS
              </span>

              <button
                type="button"
                className={buttonSecondary}
                onClick={load}
                disabled={busy}
              >
                <RefreshCw
                  size={15}
                  className={busy ? "animate-spin" : ""}
                />
                Refresh
              </button>
            </div>
          </header>

          {/* ALERTS */}
          {error && (
            <div className="mb-5 flex items-start gap-3 rounded-xl border border-[#efd1ca] bg-[#fff1ed] px-4 py-3 text-xs text-[#963f36]">
              <X size={17} className="mt-0.5 shrink-0" />
              <p>{error}</p>
            </div>
          )}

          {notice && (
            <div className="mb-5 flex items-start gap-3 rounded-xl border border-[#d3e5d0] bg-[#edf5eb] px-4 py-3 text-xs text-[#356343]">
              <Check size={17} className="mt-0.5 shrink-0" />
              <p>{notice}</p>
            </div>
          )}

          {/* OVERVIEW */}
          {section === "overview" && (
            <>
              <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-2 xl:grid-cols-4">
                {[
                  ["Schools", stats.totalUsers || 0, School],
                  ["Participants", stats.participants || 0, Users],
                  ["Events", stats.events || 0, Trophy],
                  ["Certificates", stats.certificates || 0, Award],
                  ["Submitted", stats.submitted || 0, FileText],
                  ["Awaiting review", stats.pending || 0, CalendarDays],
                  ["Points awarded", stats.totalPoints || 0, Medal],
                  ["School profiles", stats.totalProfiles || 0, ClipboardList]
                ].map(([label, value, Icon]) => (
                  <article
                    key={label}
                    className="rounded-2xl border border-scout-border bg-scout-surface p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md sm:p-5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-medium text-scout-muted">
                        {label}
                      </span>

                      <div className="grid h-9 w-9 place-items-center rounded-xl bg-scout-background">
                        <Icon size={18} className="text-scout-golden" />
                      </div>
                    </div>

                    <strong className="my-4 block font-serif text-3xl font-semibold text-scout-secondary">
                      {Number(value).toLocaleString()}
                    </strong>

                    <p className="text-[8px] font-bold tracking-[1.5px] text-scout-muted">
                      LIVE DATABASE
                    </p>
                  </article>
                ))}
              </div>

              <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">

                <section className="rounded-2xl border border-scout-border bg-scout-surface p-5 shadow-sm">
                  <div className="mb-5 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-[10px] font-bold tracking-[2px] text-scout-golden">
                        LEADERBOARD
                      </p>
                      <h2 className="mt-2 font-serif text-2xl text-scout-secondary">
                        Top schools
                      </h2>
                    </div>

                    <button
                      type="button"
                      className="text-xs font-semibold text-scout-golden hover:underline"
                      onClick={() => setSection("rankings")}
                    >
                      View all →
                    </button>
                  </div>

                  {leaderboard.slice(0, 5).length ? (
                    leaderboard.slice(0, 5).map((row) => (
                      <div
                        key={row.schoolId}
                        className="flex items-center gap-3 border-b border-scout-border py-3 last:border-0"
                      >
                        <b className="w-8 font-serif text-lg text-scout-golden">
                          #{row.rank}
                        </b>

                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-semibold text-scout-secondary">
                            {row.schoolName}
                          </p>
                          <p className="mt-1 text-[9px] text-scout-muted">
                            {row.district || "District not set"}
                          </p>
                        </div>

                        <strong className="whitespace-nowrap text-xs text-scout-golden">
                          {row.points} pts
                        </strong>
                      </div>
                    ))
                  ) : (
                    <EmptyState>
                      No points have been awarded yet.
                    </EmptyState>
                  )}
                </section>

                <section className="rounded-2xl border border-scout-border bg-scout-surface p-5 shadow-sm">
                  <div className="mb-5">
                    <p className="text-[10px] font-bold tracking-[2px] text-scout-golden">
                      QUICK ACTIONS
                    </p>
                    <h2 className="mt-2 font-serif text-2xl text-scout-secondary">
                      Manage programme
                    </h2>
                  </div>

                  <div className="grid grid-cols-2 gap-3 max-sm:grid-cols-1">
                    <button
                      type="button"
                      className="flex items-center gap-3 rounded-xl border border-scout-border bg-scout-background p-4 text-left text-xs font-semibold text-scout-brown transition hover:border-scout-golden hover:bg-scout-surface"
                      onClick={() => openSchool()}
                    >
                      <Plus size={18} className="text-scout-golden" />
                      Add school
                    </button>

                    <button
                      type="button"
                      className="flex items-center gap-3 rounded-xl border border-scout-border bg-scout-background p-4 text-left text-xs font-semibold text-scout-brown transition hover:border-scout-golden hover:bg-scout-surface"
                      onClick={() => openEvent()}
                    >
                      <Plus size={18} className="text-scout-golden" />
                      Create event
                    </button>

                    <button
                      type="button"
                      className="flex items-center gap-3 rounded-xl border border-scout-border bg-scout-background p-4 text-left text-xs font-semibold text-scout-brown transition hover:border-scout-golden hover:bg-scout-surface"
                      onClick={() => openScore()}
                    >
                      <Medal size={18} className="text-scout-golden" />
                      Award points
                    </button>

                    <button
                      type="button"
                      className="flex items-center gap-3 rounded-xl border border-scout-border bg-scout-background p-4 text-left text-xs font-semibold text-scout-brown transition hover:border-scout-golden hover:bg-scout-surface"
                      onClick={() => openCertificate()}
                    >
                      <Award size={18} className="text-scout-golden" />
                      Issue certificate
                    </button>
                  </div>

                  <p className="mt-5 text-[10px] leading-relaxed text-scout-muted">
                    Changes are saved to MongoDB through protected admin API routes.
                  </p>
                </section>
              </div>
            </>
          )}

          {/* SCHOOLS */}
          {section === "schools" && (
            <section className="min-w-0 rounded-2xl border border-scout-border bg-scout-surface p-4 shadow-sm sm:p-6">
              <SectionHeading
                eyebrow="SCHOOL DIRECTORY"
                title="School accounts & registrations"
              >
                <button
                  type="button"
                  className={buttonPrimary}
                  onClick={() => openSchool()}
                >
                  <Plus size={16} />
                  Add school
                </button>
              </SectionHeading>

              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <SearchBox
                  value={search}
                  onChange={setSearch}
                  placeholder="Search school, email, district..."
                />

                <span className="text-xs text-scout-muted">
                  {filteredSchools.length} schools
                </span>
              </div>

              <div className="w-full overflow-x-auto rounded-xl border border-scout-border">
                <table className="w-full min-w-[760px] border-collapse text-left">
                  <thead className="bg-scout-background">
                    <tr>
                      {["School", "District", "Scouts", "Account", "Registration", "Actions"].map((heading) => (
                        <th key={heading} className="border-b border-scout-border px-4 py-4 text-[9px] font-bold uppercase tracking-wider text-scout-golden">
                          {heading}
                        </th>
                      ))}
                    </tr>
                  </thead>

                  <tbody>
                    {filteredSchools.map((school) => (
                      <tr key={school._id} className="border-b border-scout-border text-xs text-scout-muted transition hover:bg-scout-background/60">
                        <td className="px-4 py-4">
                          <b className="text-scout-secondary">
                            {school.schoolName || "Unnamed school"}
                          </b>
                          <small className="mt-1 block">
                            {school.user?.email}
                          </small>
                        </td>

                        <td className="px-4 py-4">
                          {school.district || "—"}
                        </td>

                        <td className="px-4 py-4">
                          {school.participantCount || 0}
                          <small className="mt-1 block">
                            {school.leaderCount || 0} leaders
                          </small>
                        </td>

                        <td className="px-4 py-4">
                          <StatusPill type={school.user?.isActive === false ? "danger" : "success"}>
                            {school.user?.isActive === false ? "Disabled" : "Active"}
                          </StatusPill>
                        </td>

                        <td className="px-4 py-4">
                          <select
                            className="rounded-lg border border-scout-border bg-scout-background px-2.5 py-2 text-[10px] text-scout-secondary outline-none focus:border-scout-golden"
                            value={school.status || "Draft"}
                            onChange={async (e) => {
                              try {
                                await api.patch(`/admin/clients/${school._id}`, {
                                  status: e.target.value
                                });
                                message("Registration status updated.");
                                await load();
                              } catch (err) {
                                fail(err);
                              }
                            }}
                          >
                            <option>Draft</option>
                            <option>Submitted</option>
                            <option>Approved</option>
                            <option>Needs changes</option>
                          </select>
                        </td>

                        <td className="px-4 py-4">
                          <div className="flex gap-2">
                            <button
                              type="button"
                              className={actionButton}
                              title="Edit school"
                              onClick={() => openSchool(school)}
                            >
                              <Pencil size={15} />
                            </button>

                            <button
                              type="button"
                              className={actionButton}
                              title="Enable or disable account"
                              onClick={async () => {
                                try {
                                  await api.patch(`/admin/users/${school.user?._id}/active`);
                                  message("Account status changed.");
                                  await load();
                                } catch (err) {
                                  fail(err);
                                }
                              }}
                            >
                              <Power size={15} />
                            </button>

                            <button
                              type="button"
                              className={dangerButton}
                              title="Delete school"
                              onClick={() =>
                                remove(
                                  `/admin/clients/${school._id}`,
                                  school.schoolName || "school"
                                )
                              }
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}

                    {!filteredSchools.length && (
                      <tr>
                        <td colSpan="6" className="p-8">
                          <EmptyState>No schools found.</EmptyState>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* PARTICIPANTS */}
          {section === "participants" && (
            <section className="min-w-0 rounded-2xl border border-scout-border bg-scout-surface p-4 shadow-sm sm:p-6">
              <SectionHeading
                eyebrow="SCOUT DIRECTORY"
                title="Participants"
              >
                <button
                  type="button"
                  className={buttonPrimary}
                  onClick={() => openParticipant()}
                >
                  <Plus size={16} />
                  Add participant
                </button>
              </SectionHeading>

              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <SearchBox
                  value={search}
                  onChange={setSearch}
                  placeholder="Search participant or school..."
                />

                <span className="text-xs text-scout-muted">
                  {filteredParticipants.length} participants
                </span>
              </div>

              <div className="w-full overflow-x-auto rounded-xl border border-scout-border">
                <table className="w-full min-w-[900px] border-collapse text-left">
                  <thead className="bg-scout-background">
                    <tr>
                      {["Participant", "School", "Rank", "Age", "Mobile", "Review", "Guardian", "Actions"].map((heading) => (
                        <th key={heading} className="border-b border-scout-border px-4 py-4 text-[9px] font-bold uppercase tracking-wider text-scout-golden">
                          {heading}
                        </th>
                      ))}
                    </tr>
                  </thead>

                  <tbody>
                    {filteredParticipants.map((participant) => (
                      <tr key={participant._id} className="border-b border-scout-border text-xs text-scout-muted transition hover:bg-scout-background/60">
                        <td className="px-4 py-4">
                          <b className="text-scout-secondary">
                            {participant.fullName}
                          </b>
                          <small className="mt-1 block">
                            {participant.gender || ""}
                          </small>
                        </td>

                        <td className="px-4 py-4">
                          {participant.school?.schoolName || "—"}
                        </td>

                        <td className="px-4 py-4">
                          {participant.scoutRank || "—"}
                        </td>

                        <td className="px-4 py-4">
                          {participant.age || "—"}
                        </td>

                        <td className="px-4 py-4">
                          {participant.mobileNumber || "—"}
                        </td>

                        <td className="px-4 py-4">
                          <select
                            className="rounded-lg border border-scout-border bg-scout-background px-2 py-2 text-[10px] text-scout-secondary outline-none"
                            value={participant.reviewStatus || "Pending"}
                            onChange={async (e) => {
                              const reviewStatus = e.target.value;

                              try {
                                await api.patch(`/admin/participants/${participant._id}`, {
                                  reviewStatus,
                                  eligibilityStatus:
                                    reviewStatus === "Approved"
                                      ? "Eligible"
                                      : participant.gender === "Female"
                                        ? "Needs admin review"
                                        : "Pending review"
                                });

                                message("Participant review updated.");
                                await load();
                              } catch (err) {
                                fail(err);
                              }
                            }}
                          >
                            <option>Pending</option>
                            <option>Approved</option>
                            <option>Rejected</option>
                          </select>

                          {participant.gender === "Female" && (
                            <small className="mt-1 block text-[#a45143]">
                              Eligibility flagged
                            </small>
                          )}
                        </td>

                        <td className="px-4 py-4">
                          {participant.guardianName || "—"}
                          <small className="mt-1 block">
                            {participant.guardianPhone}
                          </small>
                        </td>

                        <td className="px-4 py-4">
                          <div className="flex gap-2">
                            <button
                              type="button"
                              className={actionButton}
                              onClick={() => openParticipant(participant)}
                            >
                              <Pencil size={15} />
                            </button>

                            <button
                              type="button"
                              className={dangerButton}
                              onClick={() =>
                                remove(
                                  `/admin/participants/${participant._id}`,
                                  participant.fullName
                                )
                              }
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}

                    {!filteredParticipants.length && (
                      <tr>
                        <td colSpan="8" className="p-8">
                          <EmptyState>No participants found.</EmptyState>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* EVENTS */}
          {section === "events" && (
            <section className="rounded-2xl border border-scout-border bg-scout-surface p-4 shadow-sm sm:p-6">
              <SectionHeading
                eyebrow="PROGRAMME ACTIVITIES"
                title="Sports & events"
              >
                <button
                  type="button"
                  className={buttonPrimary}
                  onClick={() => openEvent()}
                >
                  <Plus size={16} />
                  Create event
                </button>
              </SectionHeading>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {events.map((event) => (
                  <article
                    key={event._id}
                    className="rounded-2xl border border-scout-border bg-scout-surface p-5 transition hover:border-scout-golden/60 hover:shadow-md"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <StatusPill>{event.category}</StatusPill>
                      <StatusPill type={event.isActive ? "success" : "danger"}>
                        {event.isActive ? "Active" : "Inactive"}
                      </StatusPill>
                    </div>

                    <h3 className="mt-5 font-serif text-xl font-semibold text-scout-secondary">
                      {event.name}
                    </h3>

                    <p className="mt-2 min-h-10 text-[11px] leading-relaxed text-scout-muted">
                      {event.description || "No description provided."}
                    </p>

                    <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-[10px] text-scout-muted">
                      <span className="flex items-center gap-1.5">
                        <CalendarDays size={13} />
                        {event.date
                          ? new Date(event.date).toLocaleDateString()
                          : "Date not set"}
                      </span>

                      <span>{event.location || "Location not set"}</span>
                    </div>

                    <div className="my-4 grid grid-cols-3 gap-2 rounded-xl bg-scout-background p-3 text-center">
                      {[
                        ["1st", event.positionPoints?.["1"] ?? 100],
                        ["2nd", event.positionPoints?.["2"] ?? 75],
                        ["3rd", event.positionPoints?.["3"] ?? 50]
                      ].map(([position, points]) => (
                        <div key={position}>
                          <p className="text-[9px] text-scout-muted">
                            {position}
                          </p>
                          <p className="mt-1 text-xs font-bold text-scout-golden">
                            {points} pts
                          </p>
                        </div>
                      ))}
                    </div>

                    <div className="flex gap-2 border-t border-scout-border pt-4">
                      <button
                        type="button"
                        className={buttonSecondary}
                        onClick={() => openEvent(event)}
                      >
                        <Pencil size={14} />
                        Edit
                      </button>

                      <button
                        type="button"
                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#ecd8d2] px-4 py-3 text-xs font-semibold text-[#a45143] transition hover:bg-[#fff1ed]"
                        onClick={() =>
                          remove(`/admin/events/${event._id}`, event.name)
                        }
                      >
                        <Trash2 size={14} />
                        Delete
                      </button>
                    </div>
                  </article>
                ))}

                {!events.length && (
                  <div className="md:col-span-2">
                    <EmptyState>
                      No events created. Add the first competition or activity.
                    </EmptyState>
                  </div>
                )}
              </div>
            </section>
          )}

          {/* SCORES */}
          {section === "scores" && (
            <section className="rounded-2xl border border-scout-border bg-scout-surface p-4 shadow-sm sm:p-6">
              <SectionHeading
                eyebrow="SCORING CENTRE"
                title="Points & marks"
              >
                <button
                  type="button"
                  className={buttonPrimary}
                  onClick={() => openScore()}
                >
                  <Plus size={16} />
                  Award points
                </button>
              </SectionHeading>

              <p className="mb-5 text-[10px] text-scout-muted">
                {scores.length} score records · totals recalculate automatically
              </p>

              <div className="w-full overflow-x-auto rounded-xl border border-scout-border">
                <table className="w-full min-w-[760px] border-collapse text-left">
                  <thead className="bg-scout-background">
                    <tr>
                      {["School", "Activity", "Category", "Marks", "Position", "Points", "Actions"].map((heading) => (
                        <th key={heading} className="border-b border-scout-border px-4 py-4 text-[9px] font-bold uppercase tracking-wider text-scout-golden">
                          {heading}
                        </th>
                      ))}
                    </tr>
                  </thead>

                  <tbody>
                    {scores.map((score) => (
                      <tr key={score._id} className="border-b border-scout-border text-[11px] text-scout-muted hover:bg-scout-background/60">
                        <td className="px-4 py-4 font-semibold text-scout-secondary">
                          {score.school?.schoolName || "—"}
                        </td>

                        <td className="px-4 py-4">
                          {score.title}
                          <small className="mt-1 block">
                            {score.event?.name || score.description || ""}
                          </small>
                        </td>

                        <td className="px-4 py-4">
                          {score.category}
                        </td>

                        <td className="px-4 py-4">
                          {score.marks ?? "—"}
                          {score.maxMarks ? ` / ${score.maxMarks}` : ""}
                        </td>

                        <td className="px-4 py-4">
                          {score.position || "—"}
                        </td>

                        <td className="px-4 py-4">
                          <b className={score.points < 0 ? "text-[#a34d40]" : "text-[#557c4d]"}>
                            {score.points}
                          </b>
                        </td>

                        <td className="px-4 py-4">
                          <div className="flex gap-2">
                            <button
                              type="button"
                              className={actionButton}
                              onClick={() => openScore(score)}
                            >
                              <Pencil size={15} />
                            </button>

                            <button
                              type="button"
                              className={dangerButton}
                              onClick={() =>
                                remove(`/admin/scores/${score._id}`, "score record")
                              }
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}

                    {!scores.length && (
                      <tr>
                        <td colSpan="7" className="p-8">
                          <EmptyState>
                            No scores yet. Award points to start the leaderboard.
                          </EmptyState>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* RANKINGS */}
          {section === "rankings" && (
            <section className="rounded-2xl border border-scout-border bg-scout-surface p-4 shadow-sm sm:p-6">
              <SectionHeading
                eyebrow="LIVE LEADERBOARD"
                title="School rankings"
              >
                <select
                  className="rounded-xl border border-scout-border bg-scout-background px-3 py-3 text-xs text-scout-secondary outline-none focus:border-scout-golden"
                  value={rankCategory}
                  onChange={(e) => setRankCategory(e.target.value)}
                >
                  <option>Overall</option>
                  <option>Sports</option>
                  <option>Scouting</option>
                  <option>Achievement</option>
                </select>
              </SectionHeading>

              <p className="mb-5 text-[10px] text-scout-muted">
                Rankings are calculated from saved score records.
              </p>

              <div className="overflow-x-auto rounded-xl border border-scout-border">
                <table className="w-full min-w-[650px] border-collapse text-left">
                  <thead className="bg-scout-background">
                    <tr>
                      {["Rank", "School", "District", "Score entries", "Total points"].map((heading) => (
                        <th key={heading} className="border-b border-scout-border px-4 py-4 text-[9px] font-bold uppercase tracking-wider text-scout-golden">
                          {heading}
                        </th>
                      ))}
                    </tr>
                  </thead>

                  <tbody>
                    {leaderboard.map((row) => (
                      <tr key={row.schoolId} className="border-b border-scout-border text-[11px] text-scout-muted hover:bg-scout-background/60">
                        <td className="px-4 py-4 font-serif text-lg font-semibold text-scout-golden">
                          #{row.rank}
                        </td>

                        <td className="px-4 py-4 font-semibold text-scout-secondary">
                          {row.schoolName}
                        </td>

                        <td className="px-4 py-4">
                          {row.district || "—"}
                        </td>

                        <td className="px-4 py-4">
                          {row.scoreEntries}
                        </td>

                        <td className="px-4 py-4 font-bold text-[#557c4d]">
                          {Number(row.points).toLocaleString()}
                        </td>
                      </tr>
                    ))}

                    {!leaderboard.length && (
                      <tr>
                        <td colSpan="5" className="p-8">
                          <EmptyState>
                            No schools have earned points in this ranking yet.
                          </EmptyState>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* CERTIFICATES */}
          {section === "certificates" && (
            <section className="rounded-2xl border border-scout-border bg-scout-surface p-4 shadow-sm sm:p-6">
              <SectionHeading
                eyebrow="RECOGNITION"
                title="Certificates & achievements"
              >
                <button
                  type="button"
                  className={buttonPrimary}
                  onClick={() => openCertificate()}
                >
                  <Plus size={16} />
                  Issue certificate
                </button>
              </SectionHeading>

              <div className="overflow-x-auto rounded-xl border border-scout-border">
                <table className="w-full min-w-[760px] border-collapse text-left">
                  <thead className="bg-scout-background">
                    <tr>
                      {["Certificate", "Recipient", "Type", "Issued", "Points", "File", "Actions"].map((heading) => (
                        <th key={heading} className="border-b border-scout-border px-4 py-4 text-[9px] font-bold uppercase tracking-wider text-scout-golden">
                          {heading}
                        </th>
                      ))}
                    </tr>
                  </thead>

                  <tbody>
                    {certificates.map((certificate) => (
                      <tr key={certificate._id} className="border-b border-scout-border text-[11px] text-scout-muted hover:bg-scout-background/60">
                        <td className="px-4 py-4">
                          <b className="text-scout-secondary">
                            {certificate.title}
                          </b>
                          <small className="mt-1 block">
                            {certificate.certificateNumber || "No certificate number"}
                          </small>
                        </td>

                        <td className="px-4 py-4">
                          {certificate.recipientType === "participant"
                            ? certificate.participant?.fullName
                            : certificate.school?.schoolName}
                        </td>

                        <td className="px-4 py-4">
                          {certificate.recipientType}
                        </td>

                        <td className="px-4 py-4">
                          {certificate.issuedDate
                            ? new Date(certificate.issuedDate).toLocaleDateString()
                            : "—"}
                        </td>

                        <td className="px-4 py-4">
                          {certificate.pointsAwarded || 0}
                        </td>

                        <td className="px-4 py-4">
                          {certificate.fileUrl ? (
                            <a
                              className="font-semibold text-scout-golden underline"
                              href={certificate.fileUrl}
                              target="_blank"
                              rel="noreferrer"
                            >
                              Open file ↗
                            </a>
                          ) : "—"}
                        </td>

                        <td className="px-4 py-4">
                          <div className="flex gap-2">
                            <button
                              type="button"
                              className={actionButton}
                              onClick={() => openCertificate(certificate)}
                            >
                              <Pencil size={15} />
                            </button>

                            <button
                              type="button"
                              className={dangerButton}
                              onClick={() =>
                                remove(
                                  `/admin/certificates/${certificate._id}`,
                                  certificate.title
                                )
                              }
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}

                    {!certificates.length && (
                      <tr>
                        <td colSpan="7" className="p-8">
                          <EmptyState>No certificates issued yet.</EmptyState>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* REPORTS */}
          {section === "reports" && (
            <section className="rounded-2xl border border-scout-border bg-scout-surface p-4 shadow-sm sm:p-6">
              <SectionHeading
                eyebrow="DATA & EXPORTS"
                title="Programme reports"
              />

              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <article className="rounded-2xl border border-scout-border bg-scout-background p-5">
                  <div className="grid h-11 w-11 place-items-center rounded-xl bg-scout-surface">
                    <FileText className="text-scout-golden" />
                  </div>

                  <h3 className="mt-4 font-serif text-lg font-semibold text-scout-secondary">
                    Complete data export
                  </h3>

                  <p className="my-3 min-h-10 text-[10px] leading-relaxed text-scout-muted">
                    Download programme data as a JSON file.
                  </p>

                  <button
                    type="button"
                    className={buttonPrimary}
                    onClick={exportReport}
                  >
                    <Download size={15} />
                    Export all data
                  </button>
                </article>

                <article className="rounded-2xl border border-scout-border bg-scout-background p-5">
                  <div className="grid h-11 w-11 place-items-center rounded-xl bg-scout-surface">
                    <TrendingUp className="text-scout-golden" />
                  </div>

                  <h3 className="mt-4 font-serif text-lg font-semibold text-scout-secondary">
                    Leaderboard snapshot
                  </h3>

                  <p className="my-3 min-h-10 text-[10px] text-scout-muted">
                    Current overall ranking.
                  </p>

                  <strong className="text-xs text-scout-golden">
                    {leaderboard.length} ranked schools
                  </strong>
                </article>

                <article className="rounded-2xl border border-scout-border bg-scout-background p-5">
                  <div className="grid h-11 w-11 place-items-center rounded-xl bg-scout-surface">
                    <ClipboardList className="text-scout-golden" />
                  </div>

                  <h3 className="mt-4 font-serif text-lg font-semibold text-scout-secondary">
                    Scoring records
                  </h3>

                  <p className="my-3 min-h-10 text-[10px] text-scout-muted">
                    Point adjustments and scoring records.
                  </p>

                  <strong className="text-xs text-scout-golden">
                    {scores.length} saved records
                  </strong>
                </article>
              </div>
            </section>
          )}

          {/* ACTIVITY */}
          {section === "activity" && (
            <section className="rounded-2xl border border-scout-border bg-scout-surface p-4 shadow-sm sm:p-6">
              <SectionHeading
                eyebrow="AUDIT TRAIL"
                title="Admin activity history"
              >
                <StatusPill>
                  {activities.length} recent actions
                </StatusPill>
              </SectionHeading>

              <div>
                {activities.map((activity) => (
                  <article
                    key={activity._id}
                    className="flex gap-4 border-b border-scout-border py-5 last:border-0"
                  >
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-scout-background text-scout-golden">
                      <History size={17} />
                    </span>

                    <div className="min-w-0 flex-1">
                      <b className="text-xs text-scout-secondary">
                        {activity.action}
                      </b>

                      <p className="my-1 text-[10px] leading-relaxed text-scout-muted">
                        {activity.details || activity.entityType}
                      </p>

                      <small className="text-[9px] text-scout-muted">
                        {activity.admin?.name || "Admin"} ·{" "}
                        {new Date(activity.createdAt).toLocaleString()}
                      </small>
                    </div>
                  </article>
                ))}

                {!activities.length && (
                  <EmptyState>No admin actions recorded yet.</EmptyState>
                )}
              </div>
            </section>
          )}

          {/* LOADING */}
          {busy && (
            <div className="mt-5 flex items-center gap-2 rounded-xl bg-scout-background px-4 py-3 text-xs text-scout-muted">
              <RefreshCw size={15} className="animate-spin" />
              Updating live data...
            </div>
          )}
        </section>
      </main>

      {/* SCHOOL MODAL */}
      {modal === "school" && (
        <Modal
          title={editing ? "Edit school" : "Create school account"}
          onClose={() => setModal("")}
        >
          <form
            className="grid grid-cols-1 gap-4 sm:grid-cols-2"
            onSubmit={saveSchool}
          >
            <Input
              label="School name *"
              required
              value={schoolForm.schoolName}
              onChange={(value) => updateSchool("schoolName", value)}
            />

            <Input
              label={editing ? "Account email" : "Login email *"}
              type="email"
              required={!editing}
              value={schoolForm.email}
              onChange={(value) => updateSchool("email", value)}
            />

            <Input
              label={
                editing
                  ? "New password (leave blank to keep current)"
                  : "Temporary password * (8+ characters)"
              }
              type="password"
              required={!editing}
              minLength={editing ? undefined : 8}
              value={schoolForm.password}
              onChange={(value) => updateSchool("password", value)}
            />

            <Input
              label="School telephone"
              value={schoolForm.schoolPhone}
              onChange={(value) => updateSchool("schoolPhone", value)}
            />

            <Input
              label="District"
              value={schoolForm.district}
              onChange={(value) => updateSchool("district", value)}
            />

            <Input
              label="Scout group"
              value={schoolForm.scoutGroup}
              onChange={(value) => updateSchool("scoutGroup", value)}
            />

            <Input
              label="Participants"
              type="number"
              min="0"
              value={schoolForm.participantCount}
              onChange={(value) => updateSchool("participantCount", value)}
            />

            <Input
              label="Scout leaders"
              type="number"
              min="0"
              value={schoolForm.leaderCount}
              onChange={(value) => updateSchool("leaderCount", value)}
            />

            <Input
              label="Other adults"
              type="number"
              min="0"
              value={schoolForm.otherAdultCount}
              onChange={(value) => updateSchool("otherAdultCount", value)}
            />

            <Input
              label="Guardian name"
              value={schoolForm.guardianName}
              onChange={(value) => updateSchool("guardianName", value)}
            />

            <Input
              label="Guardian phone"
              value={schoolForm.guardianPhone}
              onChange={(value) => updateSchool("guardianPhone", value)}
            />

            <Input
              label="Guardian email"
              type="email"
              value={schoolForm.guardianEmail}
              onChange={(value) => updateSchool("guardianEmail", value)}
            />

            <Input
              label="Contact person"
              value={schoolForm.contactPersonName}
              onChange={(value) => updateSchool("contactPersonName", value)}
            />

            <Input
              label="Contact phone"
              value={schoolForm.contactPersonPhone}
              onChange={(value) => updateSchool("contactPersonPhone", value)}
            />

            <Input
              label="Contact position"
              value={schoolForm.contactPersonPosition}
              onChange={(value) => updateSchool("contactPersonPosition", value)}
            />

            <SelectField
              label="Registration status"
              value={schoolForm.status}
              onChange={(value) => updateSchool("status", value)}
              options={["Draft", "Submitted", "Approved", "Needs changes"].map(
                (value) => [value, value]
              )}
            />

            <TextArea
              label="School address"
              value={schoolForm.schoolAddress}
              onChange={(value) => updateSchool("schoolAddress", value)}
            />

            <TextArea
              label="Additional notes"
              value={schoolForm.notes}
              onChange={(value) => updateSchool("notes", value)}
            />

            {editing && (
              <p className="rounded-xl border border-scout-border bg-scout-background p-3 text-[10px] leading-relaxed text-scout-muted sm:col-span-2">
                Existing account email and password are not changed from this school profile editor unless your backend supports those updates.
              </p>
            )}

            <FormActions
              onClose={() => setModal("")}
              label={saving ? "Saving..." : "Save school"}
            />
          </form>
        </Modal>
      )}

      {/* PARTICIPANT MODAL */}
      {modal === "participant" && (
        <Modal
          title={editing ? "Edit participant" : "Add participant"}
          onClose={() => setModal("")}
        >
          <form
            className="grid grid-cols-1 gap-4 sm:grid-cols-2"
            onSubmit={saveParticipant}
          >
            <SelectField
              label="School *"
              value={participantForm.school}
              onChange={(value) => updateParticipant("school", value)}
              options={[["", "Choose school"], ...schoolOptions]}
            />

            <Input
              label="Full name *"
              required
              value={participantForm.fullName}
              onChange={(value) => updateParticipant("fullName", value)}
            />

            <Input
              label="Scout rank"
              value={participantForm.scoutRank}
              onChange={(value) => updateParticipant("scoutRank", value)}
            />

            <Input
              label="Age"
              type="number"
              min="1"
              value={participantForm.age}
              onChange={(value) => updateParticipant("age", value)}
            />

            <SelectField
              label="Gender"
              value={participantForm.gender}
              onChange={(value) => {
                setParticipantForm((form) => ({
                  ...form,
                  gender: value,
                  eligibilityStatus:
                    value === "Female"
                      ? "Needs admin review"
                      : "Pending review",
                  reviewStatus: "Pending"
                }));
              }}
              options={[
                ["", "Choose gender"],
                ["Male", "Male"],
                ["Female", "Female"]
              ]}
            />

            <Input
              label="Mobile number"
              value={participantForm.mobileNumber}
              onChange={(value) => updateParticipant("mobileNumber", value)}
            />

            <SelectField
              label="Admin review"
              value={participantForm.reviewStatus}
              onChange={(value) => {
                setParticipantForm((form) => ({
                  ...form,
                  reviewStatus: value,
                  eligibilityStatus:
                    value === "Approved"
                      ? "Eligible"
                      : form.gender === "Female"
                        ? "Needs admin review"
                        : "Pending review"
                }));
              }}
              options={["Pending", "Approved", "Rejected"].map(
                (value) => [value, value]
              )}
            />

            <Input
              label="Guardian name"
              value={participantForm.guardianName}
              onChange={(value) => updateParticipant("guardianName", value)}
            />

            <Input
              label="Guardian phone"
              value={participantForm.guardianPhone}
              onChange={(value) => updateParticipant("guardianPhone", value)}
            />

            <TextArea
              label="Notes"
              value={participantForm.notes}
              onChange={(value) => updateParticipant("notes", value)}
            />

            <FormActions
              onClose={() => setModal("")}
              label={saving ? "Saving..." : "Save participant"}
            />
          </form>
        </Modal>
      )}

      {/* EVENT MODAL */}
      {modal === "event" && (
        <Modal
          title={editing ? "Edit event" : "Create event"}
          onClose={() => setModal("")}
        >
          <form
            className="grid grid-cols-1 gap-4 sm:grid-cols-2"
            onSubmit={saveEvent}
          >
            <Input
              label="Event name *"
              required
              value={eventForm.name}
              onChange={(value) => updateEvent("name", value)}
            />

            <SelectField
              label="Category"
              value={eventForm.category}
              onChange={(value) => updateEvent("category", value)}
              options={["Sports", "Scouting", "Achievement"].map(
                (value) => [value, value]
              )}
            />

            <Input
              label="Date"
              type="date"
              value={eventForm.date}
              onChange={(value) => updateEvent("date", value)}
            />

            <Input
              label="Location"
              value={eventForm.location}
              onChange={(value) => updateEvent("location", value)}
            />

            <SelectField
              label="Scoring method"
              value={eventForm.scoringMode}
              onChange={(value) => updateEvent("scoringMode", value)}
              options={[
                ["manual", "Manual points"],
                ["position", "Automatic by position"],
                ["both", "Manual + automatic"]
              ]}
            />

            <SelectField
              label="Status"
              value={String(eventForm.isActive)}
              onChange={(value) => updateEvent("isActive", value === "true")}
              options={[
                ["true", "Active"],
                ["false", "Inactive"]
              ]}
            />

            <Input
              label="1st place points"
              type="number"
              value={eventForm.first}
              onChange={(value) => updateEvent("first", value)}
            />

            <Input
              label="2nd place points"
              type="number"
              value={eventForm.second}
              onChange={(value) => updateEvent("second", value)}
            />

            <Input
              label="3rd place points"
              type="number"
              value={eventForm.third}
              onChange={(value) => updateEvent("third", value)}
            />

            <TextArea
              label="Description"
              value={eventForm.description}
              onChange={(value) => updateEvent("description", value)}
            />

            <FormActions
              onClose={() => setModal("")}
              label={saving ? "Saving..." : "Save event"}
            />
          </form>
        </Modal>
      )}

      {/* SCORE MODAL */}
      {modal === "score" && (
        <Modal
          title={editing ? "Edit score / points" : "Award points or enter marks"}
          onClose={() => setModal("")}
        >
          <form
            className="grid grid-cols-1 gap-4 sm:grid-cols-2"
            onSubmit={saveScore}
          >
            <SelectField
              label="School *"
              value={scoreForm.school}
              onChange={(value) => updateScore("school", value)}
              options={[["", "Choose school"], ...schoolOptions]}
            />

            <SelectField
              label="Event (optional)"
              value={scoreForm.event}
              onChange={(value) => {
                const event = events.find((item) => item._id === value);

                setScoreForm((form) => ({
                  ...form,
                  event: value,
                  category: event?.category || form.category
                }));
              }}
              options={[
                ["", "No event"],
                ...events.map((event) => [event._id, event.name])
              ]}
            />

            <SelectField
              label="Category"
              value={scoreForm.category}
              onChange={(value) => updateScore("category", value)}
              options={["Sports", "Scouting", "Achievement"].map(
                (value) => [value, value]
              )}
            />

            <Input
              label="Activity / result title *"
              required
              value={scoreForm.title}
              onChange={(value) => updateScore("title", value)}
            />

            <Input
              label="Marks achieved"
              type="number"
              value={scoreForm.marks}
              onChange={(value) => updateScore("marks", value)}
            />

            <Input
              label="Maximum marks"
              type="number"
              value={scoreForm.maxMarks}
              onChange={(value) => updateScore("maxMarks", value)}
            />

            <Input
              label="Position (1, 2, 3...)"
              type="number"
              value={scoreForm.position}
              onChange={(value) => updateScore("position", value)}
            />

            <Input
              label="Points to award (manual)"
              type="number"
              value={scoreForm.points}
              onChange={(value) => updateScore("points", value)}
            />

            <Input
              label="Evidence URL (optional)"
              value={scoreForm.evidenceUrl}
              onChange={(value) => updateScore("evidenceUrl", value)}
            />

            <TextArea
              label="Description / reason"
              value={scoreForm.description}
              onChange={(value) => updateScore("description", value)}
            />

            <p className="rounded-xl border border-scout-border bg-scout-background p-3 text-[10px] leading-relaxed text-scout-muted sm:col-span-2">
              If an event uses position-based scoring, a configured position (1st, 2nd or 3rd) automatically selects its points. Otherwise the manual points value is used. Negative points are allowed for penalties.
            </p>

            <FormActions
              onClose={() => setModal("")}
              label={saving ? "Saving..." : "Save score"}
            />
          </form>
        </Modal>
      )}

      {/* CERTIFICATE MODAL */}
      {modal === "certificate" && (
        <Modal
          title={editing ? "Edit certificate" : "Issue certificate"}
          onClose={() => setModal("")}
        >
          <form
            className="grid grid-cols-1 gap-4 sm:grid-cols-2"
            onSubmit={saveCertificate}
          >
            <SelectField
              label="Recipient type"
              value={certificateForm.recipientType}
              onChange={(value) => {
                setCertificateForm((form) => ({
                  ...form,
                  recipientType: value,
                  participant: ""
                }));
              }}
              options={[
                ["school", "School"],
                ["participant", "Individual participant"]
              ]}
            />

            <SelectField
              label="School *"
              value={certificateForm.school}
              onChange={(value) => {
                setCertificateForm((form) => ({
                  ...form,
                  school: value,
                  participant: ""
                }));
              }}
              options={[["", "Choose school"], ...schoolOptions]}
            />

            {certificateForm.recipientType === "participant" && (
              <SelectField
                label="Participant *"
                value={certificateForm.participant}
                onChange={(value) => updateCertificate("participant", value)}
                options={[
                  ["", "Choose participant"],
                  ...participantOptions
                ]}
              />
            )}

            <Input
              label="Certificate title *"
              required
              value={certificateForm.title}
              onChange={(value) => updateCertificate("title", value)}
            />

            <Input
              label="Certificate number"
              value={certificateForm.certificateNumber}
              onChange={(value) => updateCertificate("certificateNumber", value)}
            />

            <Input
              label="Issue date"
              type="date"
              value={certificateForm.issuedDate}
              onChange={(value) => updateCertificate("issuedDate", value)}
            />

            <Input
              label="Points for this achievement"
              type="number"
              value={certificateForm.pointsAwarded}
              onChange={(value) => updateCertificate("pointsAwarded", value)}
            />

            <Input
              label="Certificate file URL (optional)"
              value={certificateForm.fileUrl}
              onChange={(value) => updateCertificate("fileUrl", value)}
            />

            <TextArea
              label="Description"
              value={certificateForm.description}
              onChange={(value) => updateCertificate("description", value)}
            />

            <p className="rounded-xl border border-scout-border bg-scout-background p-3 text-[10px] leading-relaxed text-scout-muted sm:col-span-2">
              A positive points value creates or updates an Achievement score entry for the school. File uploads are not handled by this form; use a publicly accessible or secured file URL.
            </p>

            <FormActions
              onClose={() => setModal("")}
              label={saving ? "Saving..." : "Save certificate"}
            />
          </form>
        </Modal>
      )}
    </Shell>
  );
}
