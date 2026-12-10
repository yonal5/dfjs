import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ShieldCheck, LayoutDashboard, School, Users, Trophy, Medal, Award,
  CalendarDays, ClipboardList, Settings, History, Plus, Search, RefreshCw,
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

const blankSchool = { schoolName: "", email: "", password: "", schoolAddress: "", district: "", schoolPhone: "", scoutGroup: "", participantCount: 0, leaderCount: 0, otherAdultCount: 0, guardianName: "", guardianPhone: "", guardianEmail: "", guardianRole: "", contactPersonName: "", contactPersonPhone: "", contactPersonPosition: "", notes: "", status: "Draft" };
const blankParticipant = { school: "", fullName: "", scoutRank: "", age: "", gender: "", mobileNumber: "", guardianName: "", guardianPhone: "", notes: "", reviewStatus: "Pending", eligibilityStatus: "Pending review" };
const blankEvent = { name: "", category: "Sports", description: "", date: "", location: "", scoringMode: "both", first: 100, second: 75, third: 50, isActive: true };
const blankScore = { school: "", event: "", category: "Sports", title: "", marks: "", maxMarks: "", position: "", points: 0, description: "", evidenceUrl: "" };
const blankCertificate = { recipientType: "school", school: "", participant: "", title: "", certificateNumber: "", issuedDate: new Date().toISOString().slice(0, 10), description: "", fileUrl: "", pointsAwarded: 0 };

function Field({ label, children, wide = false }) {
  return (
    <label className={`${wide ? "sm:col-span-2" : ""} grid min-w-0 gap-2 text-[11px] font-semibold text-scout-brown`}>
      <span>{label}</span>
      {children}
    </label>
  );
}

function Input({ label, value, onChange, type = "text", ...props }) {
  const inputClass = "w-full min-w-0 rounded-lg border border-scout-border bg-scout-surface px-3 py-2.5 text-[12px] text-scout-secondary outline-none focus:border-scout-accent focus:ring-2 focus:ring-scout-accent/20";
  return <Field label={label}><input className={inputClass} type={type} value={value ?? ""} onChange={e => onChange(e.target.value)} {...props} /></Field>;
}

function SelectField({ label, value, onChange, options }) {
  const selectClass = "w-full min-w-0 rounded-lg border border-scout-border bg-scout-surface px-3 py-2.5 text-[12px] text-scout-secondary outline-none focus:border-scout-accent focus:ring-2 focus:ring-scout-accent/20";
  return <Field label={label}><select className={selectClass} value={value ?? ""} onChange={e => onChange(e.target.value)}>{options.map(o => <option key={o[0]} value={o[0]}>{o[1]}</option>)}</select></Field>;
}

function TextArea({ label, value, onChange }) {
  const textareaClass = "w-full resize-y rounded-lg border border-scout-border bg-scout-surface px-3 py-2.5 text-[12px] text-scout-secondary outline-none focus:border-scout-accent focus:ring-2 focus:ring-scout-accent/20";
  return <Field label={label} wide><textarea className={textareaClass} rows="3" value={value || ""} onChange={e => onChange(e.target.value)} /></Field>;
}

function Modal({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-scout-primary/60 p-3 sm:p-5" onMouseDown={e => e.target === e.currentTarget && onClose()}>
      <section className="max-h-[92vh] w-full max-w-[760px] overflow-y-auto rounded-xl bg-scout-surface p-4 shadow-2xl sm:p-6">
        <div className="mb-5 flex items-center justify-between gap-4">
          <h2 className="font-serif text-2xl font-medium text-scout-secondary">{title}</h2>
          <button type="button" className="grid h-9 w-9 place-items-center rounded-lg border border-scout-border bg-scout-background text-scout-brown hover:bg-[#d7e0d9]" onClick={onClose}>
            <X size={19}/>
          </button>
        </div>
        {children}
      </section>
    </div>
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
      const [d, s, p, e, sc, c, a, r] = await Promise.all([
        api.get("/admin/dashboard"), api.get("/admin/clients"),
        api.get("/admin/participants"), api.get("/admin/events"),
        api.get("/admin/scores"), api.get("/admin/certificates"),
        api.get("/admin/activity"),
        api.get(`/admin/leaderboard${rankCategory === "Overall" ? "" : `?category=${encodeURIComponent(rankCategory)}`}`)
      ]);
      setStats(d.data.stats || {});
      setSchools(s.data.profiles || []);
      setParticipants(p.data.participants || []);
      setEvents(e.data.events || []);
      setScores(sc.data.scores || []);
      setCertificates(c.data.certificates || []);
      setActivities(a.data.activities || []);
      setLeaderboard(r.data.leaderboard || []);
    } catch (err) {
      setError(err.response?.data?.message || "Could not load admin data. Check that the backend is running and your account has admin access.");
    } finally {
      setBusy(false);
    }
  }, [rankCategory]);

  useEffect(() => { load(); }, [load]);

  const filteredSchools = useMemo(() => schools.filter(p =>
    [p.schoolName, p.user?.email, p.district, p.guardianName].join(" ").toLowerCase().includes(search.toLowerCase())
  ), [schools, search]);
  const filteredParticipants = useMemo(() => participants.filter(p =>
    [p.fullName, p.school?.schoolName, p.scoutRank, p.guardianName].join(" ").toLowerCase().includes(search.toLowerCase())
  ), [participants, search]);

  const message = text => { setNotice(text); setError(""); };
  const fail = err => { setError(err.response?.data?.message || "That action could not be completed."); setNotice(""); };
  const remove = async (url, label) => {
    if (!window.confirm(`Delete ${label}? This action cannot be undone.`)) return;
    try { await api.delete(url); message(`${label} deleted.`); await load(); }
    catch (err) { fail(err); }
  };

  const openSchool = p => {
    setEditing(p?._id || null);
    setSchoolForm(p ? { ...blankSchool, ...p, email: p.user?.email || "", password: "" } : blankSchool);
    setModal("school");
  };
  const saveSchool = async e => {
    e.preventDefault();
    try {
      if (editing) {
        await api.patch(`/admin/clients/${editing}`, schoolForm);
        message("School and account details updated successfully.");
      } else {
        await api.post("/admin/clients", schoolForm);
        message("School account created.");
      }
      setModal(""); await load();
    } catch (err) { fail(err); }
  };

  const openParticipant = p => {
    setEditing(p?._id || null);
    setParticipantForm(p ? { ...blankParticipant, ...p, school: p.school?._id || p.school || "" } : blankParticipant);
    setModal("participant");
  };
  const saveParticipant = async e => {
    e.preventDefault();
    try {
      if (editing) await api.patch(`/admin/participants/${editing}`, participantForm);
      else await api.post("/admin/participants", participantForm);
      setModal(""); message("Participant saved."); await load();
    } catch (err) { fail(err); }
  };

  const openEvent = event => {
    setEditing(event?._id || null);
    const map = event?.positionPoints || {};
    setEventForm(event ? { ...blankEvent, ...event, date: event.date ? new Date(event.date).toISOString().slice(0, 10) : "", first: map["1"] ?? 100, second: map["2"] ?? 75, third: map["3"] ?? 50 } : blankEvent);
    setModal("event");
  };
  const saveEvent = async e => {
    e.preventDefault();
    const payload = { ...eventForm, positionPoints: { "1": Number(eventForm.first), "2": Number(eventForm.second), "3": Number(eventForm.third) } };
    delete payload.first; delete payload.second; delete payload.third;
    try {
      if (editing) await api.patch(`/admin/events/${editing}`, payload);
      else await api.post("/admin/events", payload);
      setModal(""); message("Event saved."); await load();
    } catch (err) { fail(err); }
  };

  const openScore = score => {
    setEditing(score?._id || null);
    setScoreForm(score ? { ...blankScore, ...score, school: score.school?._id || "", event: score.event?._id || "", marks: score.marks ?? "", maxMarks: score.maxMarks ?? "", position: score.position ?? "" } : blankScore);
    setModal("score");
  };
  const saveScore = async e => {
    e.preventDefault();
    try {
      if (editing) await api.patch(`/admin/scores/${editing}`, scoreForm);
      else await api.post("/admin/scores", scoreForm);
      setModal(""); message("Points and marks saved. Rankings have been updated."); await load();
    } catch (err) { fail(err); }
  };

  const openCertificate = cert => {
    setEditing(cert?._id || null);
    setCertificateForm(cert ? { ...blankCertificate, ...cert, school: cert.school?._id || "", participant: cert.participant?._id || "", issuedDate: cert.issuedDate ? new Date(cert.issuedDate).toISOString().slice(0, 10) : "" } : blankCertificate);
    setModal("certificate");
  };
  const saveCertificate = async e => {
    e.preventDefault();
    try {
      if (editing) await api.patch(`/admin/certificates/${editing}`, certificateForm);
      else await api.post("/admin/certificates", certificateForm);
      setModal(""); message("Certificate saved."); await load();
    } catch (err) { fail(err); }
  };

  const exportReport = async () => {
    try {
      const { data } = await api.get("/admin/export");
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a"); a.href = url; a.download = `scout-hike-report-${new Date().toISOString().slice(0, 10)}.json`; a.click();
      URL.revokeObjectURL(url); message("Report exported.");
    } catch (err) { fail(err); }
  };

  const nav = sections.find(s => s[0] === section);
  const title = nav?.[1] || "Overview";
  const schoolOptions = schools.map(s => [s._id, s.schoolName || "Unnamed school"]);
  const participantOptions = participants.filter(p => !certificateForm.school || (p.school?._id || p.school) === certificateForm.school).map(p => [p._id, p.fullName]);

  return <Shell admin>
    <main className="mx-auto grid w-[96%] max-w-[1500px] grid-cols-1 items-start gap-5 py-7 max-lg:w-[94%] lg:grid-cols-[245px_minmax(0,1fr)]">
      <aside className="sticky top-4 flex min-h-[calc(100vh-150px)] flex-col bg-scout-primary px-3.5 py-5 text-scout-surface max-lg:static max-lg:min-h-0 max-lg:rounded-lg">
        <div className="flex items-center gap-3 border-b border-white/15 px-2 pb-6 pt-2 text-xs font-bold tracking-[1.5px]">
          <ShieldCheck className="text-scout-accent" size={23}/>
          <span>SCOUT HIKE<small className="mt-1 block text-[8px] tracking-[2px] text-[#AD9C83]">ADMIN CONTROL</small></span>
        </div>
        <div className="px-2 pb-2 pt-5 text-[8px] tracking-[2px] text-[#AD9C83]">MANAGEMENT</div>
        <nav className="flex flex-col gap-1 max-lg:flex-row max-lg:flex-wrap">
          {sections.map(([id, label, Icon]) => (
            <button key={id} className={`flex items-center gap-3 rounded px-3 py-3 text-left text-xs transition ${section === id ? "bg-white/10 text-scout-surface shadow-[inset_3px_0_0_#d9a621]" : "text-[#d7cdbd] hover:bg-white/10"}`} onClick={() => { setSection(id); setSearch(""); setNotice(""); }}>
              <Icon size={17}/><span>{label}</span>{section === id && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-scout-accent"/>}
            </button>
          ))}
        </nav>
        <div className="mt-auto px-2 pb-2 pt-6 text-[8px] leading-[1.7] tracking-[.8px] text-[#AD9C83] max-lg:hidden">
          <span className="mr-2 inline-block h-1.5 w-1.5 rounded-full bg-scout-accent"/> DATABASE CONNECTED
        </div>
      </aside>

      <section className="min-w-0">
        <header className="mb-6 flex items-start justify-between gap-4 max-sm:flex-col">
          <div><span className="text-[10px] font-bold tracking-[2.5px] text-scout-golden">ST. SERVATIUS' COLLEGE / CONTROL ROOM</span><h1 className="mt-2 font-serif text-3xl font-medium text-scout-secondary sm:text-[38px]">{title}</h1></div>
          <div className="flex items-center gap-2">
            <span className="hidden items-center gap-1.5 text-[9px] tracking-wide text-scout-golden sm:flex"><ShieldCheck size={15}/> ADMIN ACCESS</span>
            <button className="inline-flex items-center gap-2 rounded-lg border border-scout-border bg-scout-surface px-3 py-2.5 text-xs text-scout-brown hover:border-scout-golden" onClick={load}><RefreshCw className={busy ? "animate-spin" : ""} size={15}/> Refresh</button>
          </div>
        </header>

        {error && <div className="mb-4 rounded-lg bg-[#f7e5e1] px-4 py-3 text-xs text-[#963f36]">{error}</div>}
        {notice && <div className="mb-4 flex items-center gap-2 rounded-lg bg-[#e5ede4] px-4 py-3 text-xs text-[#356343]"><Check size={16}/>{notice}</div>}

        {section === "overview" && <>
          <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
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
              <article className="border border-scout-border bg-scout-surface p-4" key={label}>
                <span className="flex items-center gap-2 text-[10px] text-scout-muted"><Icon className="text-scout-golden" size={18}/>{label}</span>
                <strong className="my-4 block font-serif text-3xl font-medium text-scout-secondary">{value.toLocaleString()}</strong>
                <small className="text-[8px] tracking-[1.2px] text-scout-muted">LIVE DATABASE</small>
              </article>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            <section className="border border-scout-border bg-scout-surface p-5">
              <div className="mb-4 flex items-center justify-between"><div><span className="text-[10px] font-bold tracking-[2.5px] text-scout-golden">LEADERBOARD</span><h2 className="mt-2 font-serif text-2xl">Top schools</h2></div><button className="text-xs text-scout-golden" onClick={() => setSection("rankings")}>View all →</button></div>
              {leaderboard.slice(0, 5).length ? leaderboard.slice(0, 5).map(row => (
                <div className="flex items-center gap-3 border-b border-scout-border py-3" key={row.schoolId}><b className="w-8 font-serif text-lg text-scout-golden">#{row.rank}</b><span className="flex-1 text-xs text-scout-brown">{row.schoolName}<small className="mt-1 block text-[9px] text-scout-muted">{row.district || "District not set"}</small></span><strong className="text-xs text-scout-golden">{row.points} pts</strong></div>
              )) : <p className="py-8 text-center text-xs text-scout-muted">No points have been awarded yet.</p>}
            </section>

            <section className="border border-scout-border bg-scout-surface p-5">
              <div className="mb-4"><span className="text-[10px] font-bold tracking-[2.5px] text-scout-golden">QUICK ACTIONS</span><h2 className="mt-2 font-serif text-2xl">Manage programme</h2></div>
              <div className="grid grid-cols-2 gap-2 max-sm:grid-cols-1">
                <button className="flex items-center gap-2 border border-scout-border bg-scout-background p-3 text-xs text-scout-brown" onClick={() => openSchool()}><Plus size={16}/>Add school</button>
                <button className="flex items-center gap-2 border border-scout-border bg-scout-background p-3 text-xs text-scout-brown" onClick={() => openEvent()}><Plus size={16}/>Create event</button>
                <button className="flex items-center gap-2 border border-scout-border bg-scout-background p-3 text-xs text-scout-brown" onClick={() => openScore()}><Medal size={16}/>Award points</button>
                <button className="flex items-center gap-2 border border-scout-border bg-scout-background p-3 text-xs text-scout-brown" onClick={() => openCertificate()}><Award size={16}/>Issue certificate</button>
              </div>
              <p className="mt-4 text-[10px] leading-relaxed text-scout-muted">Changes are saved to MongoDB through protected admin API routes.</p>
            </section>
          </div>
        </>}

        {section === "schools" && <section className="min-w-0 border border-scout-border bg-scout-surface p-4 sm:p-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><div><span className="text-[10px] font-bold tracking-[2.5px] text-scout-golden">SCHOOL DIRECTORY</span><h2 className="mt-2 font-serif text-2xl">School accounts & registrations</h2></div><button className="inline-flex items-center gap-2 rounded-lg bg-scout-accent px-3 py-2.5 text-xs font-semibold text-scout-secondary" onClick={() => openSchool()}><Plus size={16}/> Add school</button></div>
          <div className="mb-4 flex items-center justify-between gap-3 max-sm:flex-col max-sm:items-stretch"><div className="flex max-w-[340px] flex-1 items-center gap-2 border border-scout-border bg-scout-background px-3 max-sm:max-w-none"><Search size={16}/><input className="w-full border-0 bg-transparent py-2.5 text-xs outline-none" placeholder="Search school, email, district..." value={search} onChange={e => setSearch(e.target.value)}/></div><span className="text-xs text-scout-muted">{filteredSchools.length} schools</span></div>
          <div className="w-full overflow-x-auto"><table className="w-full min-w-[680px] border-collapse text-left"><thead><tr>{["School","District","Scouts","Account","Registration","Actions"].map(h => <th className="border-b border-scout-border px-3 py-3 text-[9px] uppercase tracking-wider text-scout-golden" key={h}>{h}</th>)}</tr></thead><tbody>
            {filteredSchools.map(p => <tr key={p._id} className="border-b border-scout-border text-xs text-scout-muted"><td className="px-3 py-3"><b className="text-scout-secondary">{p.schoolName || "Unnamed school"}</b><small className="mt-1 block">{p.user?.email}</small></td><td className="px-3 py-3">{p.district || "—"}</td><td className="px-3 py-3">{p.participantCount || 0}<small className="mt-1 block">{p.leaderCount || 0} leaders</small></td><td className="px-3 py-3"><span className={`rounded-full px-2 py-1 text-[9px] ${p.user?.isActive === false ? "bg-[#f7e5e1] text-[#a45143]" : "bg-[#e5ede4] text-[#356343]"}`}>{p.user?.isActive === false ? "Disabled" : "Active"}</span></td><td className="px-3 py-3"><select className="rounded border border-scout-border bg-scout-background px-2 py-1.5 text-[10px]" value={p.status || "Draft"} onChange={async e => { try { await api.patch(`/admin/clients/${p._id}`, { status: e.target.value }); message("Registration status updated."); await load(); } catch (err) { fail(err); } }}><option>Draft</option><option>Submitted</option><option>Approved</option><option>Needs changes</option></select></td><td className="px-3 py-3"><div className="flex gap-1"><button className="grid h-8 w-8 place-items-center rounded border border-scout-border" title="Edit school" onClick={() => openSchool(p)}><Pencil size={15}/></button><button className="grid h-8 w-8 place-items-center rounded border border-scout-border" title="Enable/disable account" onClick={async () => { try { await api.patch(`/admin/users/${p.user?._id}/active`); message("Account status changed."); await load(); } catch (err) { fail(err); } }}><Power size={15}/></button><button className="grid h-8 w-8 place-items-center rounded border border-[#ecd8d2] text-[#a24d3f]" title="Delete school" onClick={() => remove(`/admin/clients/${p._id}`, p.schoolName || "school")}><Trash2 size={15}/></button></div></td></tr>)}
            {!filteredSchools.length && <tr><td colSpan="6" className="py-8 text-center text-xs text-scout-muted">No schools found.</td></tr>}
          </tbody></table></div>
        </section>}

        {section === "participants" && <section className="min-w-0 border border-scout-border bg-scout-surface p-4 sm:p-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><div><span className="text-[10px] font-bold tracking-[2.5px] text-scout-golden">SCOUT DIRECTORY</span><h2 className="mt-2 font-serif text-2xl">Participants</h2></div><button className="inline-flex items-center gap-2 rounded-lg bg-scout-accent px-3 py-2.5 text-xs font-semibold text-scout-secondary" onClick={() => openParticipant()}><Plus size={16}/> Add participant</button></div>
          <div className="mb-4 flex items-center justify-between gap-3 max-sm:flex-col max-sm:items-stretch"><div className="flex max-w-[340px] flex-1 items-center gap-2 border border-scout-border bg-scout-background px-3 max-sm:max-w-none"><Search size={16}/><input className="w-full border-0 bg-transparent py-2.5 text-xs outline-none" placeholder="Search participant or school..." value={search} onChange={e => setSearch(e.target.value)}/></div><span className="text-xs text-scout-muted">{filteredParticipants.length} participants</span></div>
          <div className="w-full overflow-x-auto"><table className="w-full min-w-[800px] border-collapse text-left"><thead><tr>{["Participant","School","Rank","Age","Mobile","Review","Guardian","Actions"].map(h => <th className="border-b border-scout-border px-3 py-3 text-[9px] uppercase tracking-wider text-scout-golden" key={h}>{h}</th>)}</tr></thead><tbody>
            {filteredParticipants.map(p => <tr key={p._id} className="border-b border-scout-border text-xs text-scout-muted"><td className="px-3 py-3"><b className="text-scout-secondary">{p.fullName}</b><small className="mt-1 block">{p.gender || ""}</small></td><td className="px-3 py-3">{p.school?.schoolName || "—"}</td><td className="px-3 py-3">{p.scoutRank || "—"}</td><td className="px-3 py-3">{p.age || "—"}</td><td className="px-3 py-3">{p.mobileNumber || "—"}</td><td className="px-3 py-3"><select className="rounded border border-scout-border bg-scout-background px-2 py-1.5 text-[10px]" value={p.reviewStatus || "Pending"} onChange={async e => { try { await api.patch(`/admin/participants/${p._id}`, { reviewStatus: e.target.value, eligibilityStatus: e.target.value === "Approved" ? "Eligible" : (p.gender === "Female" ? "Needs admin review" : "Pending review") }); message("Participant review updated."); await load(); } catch (err) { fail(err); } }}><option>Pending</option><option>Approved</option><option>Rejected</option></select>{p.gender === "Female" && <small className="mt-1 block">Eligibility flagged</small>}</td><td className="px-3 py-3">{p.guardianName || "—"}<small className="mt-1 block">{p.guardianPhone}</small></td><td className="px-3 py-3"><div className="flex gap-1"><button className="grid h-8 w-8 place-items-center rounded border border-scout-border" onClick={() => openParticipant(p)}><Pencil size={15}/></button><button className="grid h-8 w-8 place-items-center rounded border border-[#ecd8d2] text-[#a24d3f]" onClick={() => remove(`/admin/participants/${p._id}`, p.fullName)}><Trash2 size={15}/></button></div></td></tr>)}
            {!filteredParticipants.length && <tr><td colSpan="8" className="py-8 text-center text-xs text-scout-muted">No participants yet.</td></tr>}
          </tbody></table></div>
        </section>}

        {section === "events" && <section className="border border-scout-border bg-scout-surface p-4 sm:p-6">
          <div className="mb-5 flex items-center justify-between gap-3"><div><span className="text-[10px] font-bold tracking-[2.5px] text-scout-golden">PROGRAMME ACTIVITIES</span><h2 className="mt-2 font-serif text-2xl">Sports & events</h2></div><button className="inline-flex items-center gap-2 rounded-lg bg-scout-accent px-3 py-2.5 text-xs font-semibold text-scout-secondary" onClick={() => openEvent()}><Plus size={16}/> Create event</button></div>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">{events.map(ev => <article className="border border-scout-border bg-scout-surface p-4" key={ev._id}><div className="flex justify-between"><span className="rounded-full bg-[#f2e8d1] px-2 py-1 text-[9px] text-scout-brown">{ev.category}</span><span className={`rounded-full px-2 py-1 text-[9px] ${ev.isActive ? "bg-[#e5ede4] text-[#356343]" : "bg-[#f7e5e1] text-[#a45143]"}`}>{ev.isActive ? "Active" : "Inactive"}</span></div><h3 className="mt-4 font-serif text-xl text-scout-secondary">{ev.name}</h3><p className="mt-2 min-h-8 text-[10px] leading-relaxed text-scout-muted">{ev.description || "No description provided."}</p><small className="text-[9px] text-scout-muted">{ev.date ? new Date(ev.date).toLocaleDateString() : "Date not set"} · {ev.location || "Location not set"}</small><div className="mt-2 flex gap-3 border-t border-scout-border py-3 text-[9px] text-scout-golden"><span>1st: {ev.positionPoints?.["1"] ?? 100}</span><span>2nd: {ev.positionPoints?.["2"] ?? 75}</span><span>3rd: {ev.positionPoints?.["3"] ?? 50}</span></div><div className="flex gap-2"><button className="inline-flex items-center gap-2 rounded-lg border border-scout-border px-3 py-2 text-[11px]" onClick={() => openEvent(ev)}><Pencil size={14}/> Edit</button><button className="inline-flex items-center gap-2 rounded-lg border border-scout-border px-3 py-2 text-[11px] text-[#a45143]" onClick={() => remove(`/admin/events/${ev._id}`, ev.name)}><Trash2 size={14}/> Delete</button></div></article>)}{!events.length && <p className="py-8 text-center text-xs text-scout-muted">No events created. Add the first competition or activity.</p>}</div>
        </section>}

        {section === "scores" && <section className="border border-scout-border bg-scout-surface p-4 sm:p-6">
          <div className="mb-5 flex items-center justify-between"><div><span className="text-[10px] font-bold tracking-[2.5px] text-scout-golden">SCORING CENTRE</span><h2 className="mt-2 font-serif text-2xl">Points & marks</h2></div><button className="inline-flex items-center gap-2 rounded-lg bg-scout-accent px-3 py-2.5 text-xs font-semibold text-scout-secondary" onClick={() => openScore()}><Plus size={16}/> Award points</button></div>
          <p className="mb-4 text-[10px] text-scout-muted">{scores.length} score records · totals recalculate automatically</p>
          <div className="w-full overflow-x-auto"><table className="w-full min-w-[720px] border-collapse text-left"><thead><tr>{["School","Activity","Category","Marks","Position","Points","Actions"].map(h => <th className="border-b border-scout-border px-3 py-3 text-[9px] uppercase tracking-wider text-scout-golden" key={h}>{h}</th>)}</tr></thead><tbody>{scores.map(s => <tr key={s._id} className="border-b border-scout-border text-[11px] text-scout-muted"><td className="px-3 py-3"><b className="text-scout-secondary">{s.school?.schoolName || "—"}</b></td><td className="px-3 py-3">{s.title}<small className="mt-1 block">{s.event?.name || s.description || ""}</small></td><td className="px-3 py-3">{s.category}</td><td className="px-3 py-3">{s.marks ?? "—"}{s.maxMarks ? ` / ${s.maxMarks}` : ""}</td><td className="px-3 py-3">{s.position || "—"}</td><td className="px-3 py-3"><b className={s.points < 0 ? "text-[#a34d40]" : "text-[#557c4d]"}>{s.points}</b></td><td className="px-3 py-3"><div className="flex gap-1"><button className="grid h-8 w-8 place-items-center rounded border border-scout-border" onClick={() => openScore(s)}><Pencil size={15}/></button><button className="grid h-8 w-8 place-items-center rounded border border-[#ecd8d2] text-[#a24d3f]" onClick={() => remove(`/admin/scores/${s._id}`, "score record")}><Trash2 size={15}/></button></div></td></tr>)}{!scores.length && <tr><td colSpan="7" className="py-8 text-center text-xs text-scout-muted">No scores yet. Award points to start the leaderboard.</td></tr>}</tbody></table></div>
        </section>}

        {section === "rankings" && <section className="border border-scout-border bg-scout-surface p-4 sm:p-6"><div className="mb-4 flex items-center justify-between gap-3"><div><span className="text-[10px] font-bold tracking-[2.5px] text-scout-golden">LIVE LEADERBOARD</span><h2 className="mt-2 font-serif text-2xl">School rankings</h2></div><select className="rounded border border-scout-border bg-scout-background px-3 py-2 text-xs" value={rankCategory} onChange={e => setRankCategory(e.target.value)}><option>Overall</option><option>Sports</option><option>Scouting</option><option>Achievement</option></select></div><p className="mb-4 text-[10px] text-scout-muted">Rankings are calculated from saved score records.</p><div className="overflow-x-auto"><table className="w-full min-w-[600px] border-collapse"><thead><tr>{["Rank","School","District","Score entries","Total points"].map(h => <th className="border-b border-scout-border px-3 py-3 text-left text-[9px] uppercase tracking-wider text-scout-golden" key={h}>{h}</th>)}</tr></thead><tbody>{leaderboard.map(row => <tr key={row.schoolId} className="border-b border-scout-border text-[11px] text-scout-muted"><td className="px-3 py-3 font-serif text-lg text-scout-golden">#{row.rank}</td><td className="px-3 py-3 font-semibold text-scout-secondary">{row.schoolName}</td><td className="px-3 py-3">{row.district || "—"}</td><td className="px-3 py-3">{row.scoreEntries}</td><td className="px-3 py-3 font-bold text-[#557c4d]">{row.points.toLocaleString()}</td></tr>)}{!leaderboard.length && <tr><td colSpan="5" className="py-8 text-center text-xs text-scout-muted">No schools have earned points in this ranking yet.</td></tr>}</tbody></table></div></section>}

        {section === "certificates" && <section className="border border-scout-border bg-scout-surface p-4 sm:p-6"><div className="mb-5 flex items-center justify-between gap-3"><div><span className="text-[10px] font-bold tracking-[2.5px] text-scout-golden">RECOGNITION</span><h2 className="mt-2 font-serif text-2xl">Certificates & achievements</h2></div><button className="inline-flex items-center gap-2 rounded-lg bg-scout-accent px-3 py-2.5 text-xs font-semibold text-scout-secondary" onClick={() => openCertificate()}><Plus size={16}/> Issue certificate</button></div><div className="overflow-x-auto"><table className="w-full min-w-[720px] border-collapse"><thead><tr>{["Certificate","Recipient","Type","Issued","Points","File","Actions"].map(h => <th className="border-b border-scout-border px-3 py-3 text-left text-[9px] uppercase tracking-wider text-scout-golden" key={h}>{h}</th>)}</tr></thead><tbody>{certificates.map(c => <tr key={c._id} className="border-b border-scout-border text-[11px] text-scout-muted"><td className="px-3 py-3"><b className="text-scout-secondary">{c.title}</b><small className="mt-1 block">{c.certificateNumber || "No certificate number"}</small></td><td className="px-3 py-3">{c.recipientType === "participant" ? c.participant?.fullName : c.school?.schoolName}</td><td className="px-3 py-3">{c.recipientType}</td><td className="px-3 py-3">{c.issuedDate ? new Date(c.issuedDate).toLocaleDateString() : "—"}</td><td className="px-3 py-3">{c.pointsAwarded || 0}</td><td className="px-3 py-3">{c.fileUrl ? <a className="underline text-scout-golden" href={c.fileUrl} target="_blank" rel="noreferrer">Open file ↗</a> : "—"}</td><td className="px-3 py-3"><div className="flex gap-1"><button className="grid h-8 w-8 place-items-center rounded border border-scout-border" onClick={() => openCertificate(c)}><Pencil size={15}/></button><button className="grid h-8 w-8 place-items-center rounded border border-[#ecd8d2] text-[#a24d3f]" onClick={() => remove(`/admin/certificates/${c._id}`, c.title)}><Trash2 size={15}/></button></div></td></tr>)}{!certificates.length && <tr><td colSpan="7" className="py-8 text-center text-xs text-scout-muted">No certificates issued yet.</td></tr>}</tbody></table></div></section>}

        {section === "reports" && <section className="border border-scout-border bg-scout-surface p-4 sm:p-6"><div className="mb-5"><span className="text-[10px] font-bold tracking-[2.5px] text-scout-golden">DATA & EXPORTS</span><h2 className="mt-2 font-serif text-2xl">Programme reports</h2></div><div className="grid gap-3 md:grid-cols-3"><article className="border border-scout-border p-4"><FileText className="text-scout-golden"/><h3 className="mt-3 font-serif text-lg">Complete data export</h3><p className="my-3 text-[10px] leading-relaxed text-scout-muted">Download programme data as JSON.</p><button className="inline-flex items-center gap-2 rounded-lg bg-scout-accent px-3 py-2 text-xs font-semibold text-scout-secondary" onClick={exportReport}><Download size={15}/> Export all data</button></article><article className="border border-scout-border p-4"><TrendingUp className="text-scout-golden"/><h3 className="mt-3 font-serif text-lg">Leaderboard snapshot</h3><p className="my-3 text-[10px] text-scout-muted">Current overall ranking.</p><strong className="text-xs text-scout-golden">{leaderboard.length} ranked schools</strong></article><article className="border border-scout-border p-4"><ClipboardList className="text-scout-golden"/><h3 className="mt-3 font-serif text-lg">Scoring records</h3><p className="my-3 text-[10px] text-scout-muted">Point adjustments and scores.</p><strong className="text-xs text-scout-golden">{scores.length} saved records</strong></article></div></section>}

        {section === "activity" && <section className="border border-scout-border bg-scout-surface p-4 sm:p-6"><div className="mb-5 flex items-center justify-between"><div><span className="text-[10px] font-bold tracking-[2.5px] text-scout-golden">AUDIT TRAIL</span><h2 className="mt-2 font-serif text-2xl">Admin activity history</h2></div><span className="rounded-full bg-[#f2e8d1] px-2 py-1 text-[9px]">{activities.length} recent actions</span></div><div>{activities.map(a => <article key={a._id} className="flex gap-3 border-b border-scout-border py-4"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#e8e0cd]"><History size={15}/></span><div><b className="text-xs text-scout-secondary">{a.action}</b><p className="my-1 text-[10px] text-scout-muted">{a.details || a.entityType}</p><small className="text-[9px] text-scout-muted">{a.admin?.name || "Admin"} · {new Date(a.createdAt).toLocaleString()}</small></div></article>)}{!activities.length && <p className="py-8 text-center text-xs text-scout-muted">No admin actions recorded yet.</p>}</div></section>}

        {busy && <div className="mt-4 flex items-center gap-2 text-xs text-scout-muted"><RefreshCw className="animate-spin" size={15}/> Updating live data…</div>}
      </section>
    </main>

    {modal === "school" && <Modal title={editing ? "Edit school" : "Create school account"} onClose={() => setModal("")}>
      <form className="grid gap-3 sm:grid-cols-2" onSubmit={saveSchool}>
        <Input label="School name *" required value={schoolForm.schoolName} onChange={v => setSchoolForm(f => ({...f, schoolName:v}))}/>
        <Input label={editing ? "Account email" : "Login email *"} type="email" required={!editing} value={schoolForm.email} onChange={v => setSchoolForm(f => ({...f, email:v}))}/>
        <Input label={editing ? "New password (leave blank to keep current)" : "Temporary password * (8+ characters)"} type="password" required={!editing} value={schoolForm.password} onChange={v => setSchoolForm(f => ({...f, password:v}))}/>
        <Input label="School telephone" value={schoolForm.schoolPhone} onChange={v => setSchoolForm(f => ({...f, schoolPhone:v}))}/>
        <Input label="District" value={schoolForm.district} onChange={v => setSchoolForm(f => ({...f, district:v}))}/>
        <Input label="Scout group" value={schoolForm.scoutGroup} onChange={v => setSchoolForm(f => ({...f, scoutGroup:v}))}/>
        <Input label="Participants" type="number" value={schoolForm.participantCount} onChange={v => setSchoolForm(f => ({...f, participantCount:v}))}/>
        <Input label="Scout leaders" type="number" value={schoolForm.leaderCount} onChange={v => setSchoolForm(f => ({...f, leaderCount:v}))}/>
        <Input label="Other adults" type="number" value={schoolForm.otherAdultCount} onChange={v => setSchoolForm(f => ({...f, otherAdultCount:v}))}/>
        <Input label="Guardian name" value={schoolForm.guardianName} onChange={v => setSchoolForm(f => ({...f, guardianName:v}))}/>
        <Input label="Guardian phone" value={schoolForm.guardianPhone} onChange={v => setSchoolForm(f => ({...f, guardianPhone:v}))}/>
        <Input label="Guardian email" type="email" value={schoolForm.guardianEmail} onChange={v => setSchoolForm(f => ({...f, guardianEmail:v}))}/>
        <Input label="Contact person" value={schoolForm.contactPersonName} onChange={v => setSchoolForm(f => ({...f, contactPersonName:v}))}/>
        <Input label="Contact phone" value={schoolForm.contactPersonPhone} onChange={v => setSchoolForm(f => ({...f, contactPersonPhone:v}))}/>
        <Input label="Contact position" value={schoolForm.contactPersonPosition} onChange={v => setSchoolForm(f => ({...f, contactPersonPosition:v}))}/>
        <SelectField label="Registration status" value={schoolForm.status} onChange={v => setSchoolForm(f => ({...f, status:v}))} options={["Draft","Submitted","Approved","Needs changes"].map(x=>[x,x])}/>
        <TextArea label="School address" value={schoolForm.schoolAddress} onChange={v => setSchoolForm(f => ({...f, schoolAddress:v}))}/>
        <TextArea label="Additional notes" value={schoolForm.notes} onChange={v => setSchoolForm(f => ({...f, notes:v}))}/>
        {editing && <p className="admin-form-note">Existing account email and password are not changed from this school profile editor.</p>}
        <div className="admin-form-actions"><button type="button" className="admin-secondary" onClick={() => setModal("")}>Cancel</button><button className="admin-primary"><Check size={15}/> Save school</button></div>
      </form>
    </Modal>}

    {modal === "participant" && <Modal title={editing ? "Edit participant" : "Add participant"} onClose={() => setModal("")}>
      <form className="admin-form-grid" onSubmit={saveParticipant}>
        <SelectField label="School *" value={participantForm.school} onChange={v => setParticipantForm(f=>({...f,school:v}))} options={[["","Choose school"],...schoolOptions]}/>
        <Input label="Full name *" value={participantForm.fullName} onChange={v=>setParticipantForm(f=>({...f,fullName:v}))}/>
        <Input label="Scout rank" value={participantForm.scoutRank} onChange={v=>setParticipantForm(f=>({...f,scoutRank:v}))}/>
        <Input label="Age" type="number" value={participantForm.age} onChange={v=>setParticipantForm(f=>({...f,age:v}))}/>
        <SelectField label="Gender" value={participantForm.gender} onChange={v=>setParticipantForm(f=>({...f,gender:v,eligibilityStatus:v==="Female"?"Needs admin review":"Pending review",reviewStatus:"Pending"}))} options={[["","Choose gender"],["Male","Male"],["Female","Female"]]}/>
        <Input label="Mobile number" value={participantForm.mobileNumber} onChange={v=>setParticipantForm(f=>({...f,mobileNumber:v}))}/>
        <SelectField label="Admin review" value={participantForm.reviewStatus} onChange={v=>setParticipantForm(f=>({...f,reviewStatus:v,eligibilityStatus:v==="Approved"?"Eligible":(f.gender==="Female"?"Needs admin review":"Pending review")}))} options={["Pending","Approved","Rejected"].map(x=>[x,x])}/>
        <Input label="Guardian name" value={participantForm.guardianName} onChange={v=>setParticipantForm(f=>({...f,guardianName:v}))}/>
        <Input label="Guardian phone" value={participantForm.guardianPhone} onChange={v=>setParticipantForm(f=>({...f,guardianPhone:v}))}/>
        <TextArea label="Notes" value={participantForm.notes} onChange={v=>setParticipantForm(f=>({...f,notes:v}))}/>
        <div className="admin-form-actions"><button type="button" className="admin-secondary" onClick={()=>setModal("")}>Cancel</button><button className="admin-primary"><Check size={15}/> Save participant</button></div>
      </form>
    </Modal>}

    {modal === "event" && <Modal title={editing ? "Edit event" : "Create event"} onClose={() => setModal("")}>
      <form className="admin-form-grid" onSubmit={saveEvent}>
        <Input label="Event name *" value={eventForm.name} onChange={v=>setEventForm(f=>({...f,name:v}))}/>
        <SelectField label="Category" value={eventForm.category} onChange={v=>setEventForm(f=>({...f,category:v}))} options={["Sports","Scouting","Achievement"].map(x=>[x,x])}/>
        <Input label="Date" type="date" value={eventForm.date} onChange={v=>setEventForm(f=>({...f,date:v}))}/>
        <Input label="Location" value={eventForm.location} onChange={v=>setEventForm(f=>({...f,location:v}))}/>
        <SelectField label="Scoring method" value={eventForm.scoringMode} onChange={v=>setEventForm(f=>({...f,scoringMode:v}))} options={[["manual","Manual points"],["position","Automatic by position"],["both","Manual + automatic"]]}/>
        <SelectField label="Status" value={String(eventForm.isActive)} onChange={v=>setEventForm(f=>({...f,isActive:v==="true"}))} options={[["true","Active"],["false","Inactive"]]}/>
        <Input label="1st place points" type="number" value={eventForm.first} onChange={v=>setEventForm(f=>({...f,first:v}))}/>
        <Input label="2nd place points" type="number" value={eventForm.second} onChange={v=>setEventForm(f=>({...f,second:v}))}/>
        <Input label="3rd place points" type="number" value={eventForm.third} onChange={v=>setEventForm(f=>({...f,third:v}))}/>
        <TextArea label="Description" value={eventForm.description} onChange={v=>setEventForm(f=>({...f,description:v}))}/>
        <div className="admin-form-actions"><button type="button" className="admin-secondary" onClick={()=>setModal("")}>Cancel</button><button className="admin-primary"><Check size={15}/> Save event</button></div>
      </form>
    </Modal>}

    {modal === "score" && <Modal title={editing ? "Edit score / points" : "Award points or enter marks"} onClose={() => setModal("")}>
      <form className="admin-form-grid" onSubmit={saveScore}>
        <SelectField label="School *" value={scoreForm.school} onChange={v=>setScoreForm(f=>({...f,school:v}))} options={[["","Choose school"],...schoolOptions]}/>
        <SelectField label="Event (optional)" value={scoreForm.event} onChange={v=>{const ev=events.find(x=>x._id===v);setScoreForm(f=>({...f,event:v,category:ev?.category||f.category}));}} options={[["","No event"],...events.map(x=>[x._id,x.name])]}/>
        <SelectField label="Category" value={scoreForm.category} onChange={v=>setScoreForm(f=>({...f,category:v}))} options={["Sports","Scouting","Achievement"].map(x=>[x,x])}/>
        <Input label="Activity / result title *" value={scoreForm.title} onChange={v=>setScoreForm(f=>({...f,title:v}))}/>
        <Input label="Marks achieved" type="number" value={scoreForm.marks} onChange={v=>setScoreForm(f=>({...f,marks:v}))}/>
        <Input label="Maximum marks" type="number" value={scoreForm.maxMarks} onChange={v=>setScoreForm(f=>({...f,maxMarks:v}))}/>
        <Input label="Position (1, 2, 3...)" type="number" value={scoreForm.position} onChange={v=>setScoreForm(f=>({...f,position:v}))}/>
        <Input label="Points to award (manual)" type="number" value={scoreForm.points} onChange={v=>setScoreForm(f=>({...f,points:v}))}/>
        <Input label="Evidence URL (optional)" value={scoreForm.evidenceUrl} onChange={v=>setScoreForm(f=>({...f,evidenceUrl:v}))}/>
        <TextArea label="Description / reason" value={scoreForm.description} onChange={v=>setScoreForm(f=>({...f,description:v}))}/>
        <p className="admin-form-note wide">If an event uses position-based scoring, a configured position (1st/2nd/3rd) automatically selects its points. Otherwise the manual points value is used. Negative points are allowed for penalties.</p>
        <div className="admin-form-actions"><button type="button" className="admin-secondary" onClick={()=>setModal("")}>Cancel</button><button className="admin-primary"><Check size={15}/> Save score</button></div>
      </form>
    </Modal>}

    {modal === "certificate" && <Modal title={editing ? "Edit certificate" : "Issue certificate"} onClose={() => setModal("")}>
      <form className="admin-form-grid" onSubmit={saveCertificate}>
        <SelectField label="Recipient type" value={certificateForm.recipientType} onChange={v=>setCertificateForm(f=>({...f,recipientType:v,participant:""}))} options={[["school","School"],["participant","Individual participant"]]}/>
        <SelectField label="School *" value={certificateForm.school} onChange={v=>setCertificateForm(f=>({...f,school:v,participant:""}))} options={[["","Choose school"],...schoolOptions]}/>
        {certificateForm.recipientType==="participant" && <SelectField label="Participant *" value={certificateForm.participant} onChange={v=>setCertificateForm(f=>({...f,participant:v}))} options={[["","Choose participant"],...participantOptions]}/>}
        <Input label="Certificate title *" value={certificateForm.title} onChange={v=>setCertificateForm(f=>({...f,title:v}))}/>
        <Input label="Certificate number" value={certificateForm.certificateNumber} onChange={v=>setCertificateForm(f=>({...f,certificateNumber:v}))}/>
        <Input label="Issue date" type="date" value={certificateForm.issuedDate} onChange={v=>setCertificateForm(f=>({...f,issuedDate:v}))}/>
        <Input label="Points for this achievement" type="number" value={certificateForm.pointsAwarded} onChange={v=>setCertificateForm(f=>({...f,pointsAwarded:v}))}/>
        <Input label="Certificate file URL (optional)" value={certificateForm.fileUrl} onChange={v=>setCertificateForm(f=>({...f,fileUrl:v}))}/>
        <TextArea label="Description" value={certificateForm.description} onChange={v=>setCertificateForm(f=>({...f,description:v}))}/>
        <p className="admin-form-note wide">A positive points value creates or updates an Achievement score entry for the school. Upload storage is not configured in this project yet, so use a publicly accessible or secured file URL for now.</p>
        <div className="admin-form-actions"><button type="button" className="admin-secondary" onClick={()=>setModal("")}>Cancel</button><button className="admin-primary"><Check size={15}/> Save certificate</button></div>
      </form>
    </Modal>}
  </Shell>;
}
