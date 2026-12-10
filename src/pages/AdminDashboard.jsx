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
    <main className="admin-layout">
      <aside className="admin-sidebar">
        <div className="admin-side-brand"><ShieldCheck size={23}/><span>SCOUT HIKE<small>ADMIN CONTROL</small></span></div>
        <div className="admin-side-label">MANAGEMENT</div>
        {sections.map(([id, label, Icon]) => <button key={id} className={`admin-nav-item ${section === id ? "active" : ""}`} onClick={() => { setSection(id); setSearch(""); setNotice(""); }}>
          <Icon size={17}/><span>{label}</span>{section === id && <span className="nav-current"/>}
        </button>)}
        <div className="admin-side-foot"><span className="admin-online-dot"/> DATABASE CONNECTED WHEN API IS AVAILABLE</div>
      </aside>

      <section className="admin-content">
        <header className="admin-content-head">
          <div><span className="eyebrow dark">ST. SERVATIUS' COLLEGE / CONTROL ROOM</span><h1>{title}</h1></div>
          <div className="admin-head-actions"><span className="admin-secure"><ShieldCheck size={15}/> ADMIN ACCESS</span><button className="admin-secondary" onClick={load}><RefreshCw size={15}/> Refresh</button></div>
        </header>
        {error && <div className="error admin-alert">{error}</div>}
        {notice && <div className="success admin-alert"><Check size={16}/>{notice}</div>}

        {section === "overview" && <>
          <div className="admin-stat-grid">
            {[
              ["Schools", stats.totalUsers || 0, School], ["Participants", stats.participants || 0, Users],
              ["Events", stats.events || 0, Trophy], ["Certificates", stats.certificates || 0, Award],
              ["Submitted", stats.submitted || 0, FileText], ["Awaiting review", stats.pending || 0, CalendarDays],
              ["Points awarded", stats.totalPoints || 0, Medal], ["School profiles", stats.totalProfiles || 0, ClipboardList]
            ].map(([label, value, Icon]) => <article className="admin-stat" key={label}><span><Icon size={18}/>{label}</span><strong>{value.toLocaleString()}</strong><small>LIVE DATABASE</small></article>)}
          </div>
          <div className="admin-two-col">
            <section className="admin-card"><div className="admin-card-head"><div><span className="eyebrow dark">LEADERBOARD</span><h2>Top schools</h2></div><button className="admin-text-button" onClick={() => setSection("rankings")}>View all →</button></div>
              {leaderboard.slice(0, 5).length ? leaderboard.slice(0, 5).map(row => <div className="admin-rank-row" key={row.schoolId}><b>#{row.rank}</b><span>{row.schoolName}<small>{row.district || "District not set"}</small></span><strong>{row.points} pts</strong></div>) : <p className="admin-empty">No points have been awarded yet.</p>}
            </section>
            <section className="admin-card"><div className="admin-card-head"><div><span className="eyebrow dark">QUICK ACTIONS</span><h2>Manage programme</h2></div></div>
              <div className="admin-quick-grid"><button onClick={() => openSchool()}><Plus/>Add school</button><button onClick={() => openEvent()}><Plus/>Create event</button><button onClick={() => openScore()}><Medal/>Award points</button><button onClick={() => openCertificate()}><Award/>Issue certificate</button></div>
              <p className="admin-helper">Changes are saved to MongoDB through protected admin API routes.</p>
            </section>
          </div>
        </>}

        {section === "schools" && <section className="admin-card">
          <div className="admin-card-head"><div><span className="eyebrow dark">SCHOOL DIRECTORY</span><h2>School accounts & registrations</h2></div><button className="admin-primary" onClick={() => openSchool()}><Plus size={16}/> Add school</button></div>
          <div className="admin-toolbar"><div className="admin-search"><Search size={16}/><input placeholder="Search school, email, district..." value={search} onChange={e => setSearch(e.target.value)}/></div><span>{filteredSchools.length} schools</span></div>
          <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>School</th><th>District</th><th>Scouts</th><th>Account</th><th>Registration</th><th>Actions</th></tr></thead><tbody>
            {filteredSchools.map(p => <tr key={p._id}><td><b>{p.schoolName || "Unnamed school"}</b><small>{p.user?.email}</small></td><td>{p.district || "—"}</td><td>{p.participantCount || 0}<small>{p.leaderCount || 0} leaders</small></td><td><span className={`admin-pill ${p.user?.isActive === false ? "off" : "on"}`}>{p.user?.isActive === false ? "Disabled" : "Active"}</span></td><td><select value={p.status || "Draft"} onChange={async e => { try { await api.patch(`/admin/clients/${p._id}`, { status: e.target.value }); message("Registration status updated."); await load(); } catch (err) { fail(err); } }}><option>Draft</option><option>Submitted</option><option>Approved</option><option>Needs changes</option></select></td><td className="admin-actions"><button title="Edit school" onClick={() => openSchool(p)}><Pencil size={15}/></button><button title="Enable/disable account" onClick={async () => { try { await api.patch(`/admin/users/${p.user?._id}/active`); message("Account status changed."); await load(); } catch (err) { fail(err); } }}><Power size={15}/></button><button className="danger" title="Delete school" onClick={() => remove(`/admin/clients/${p._id}`, p.schoolName || "school")}><Trash2 size={15}/></button></td></tr>)}
            {!filteredSchools.length && <tr><td colSpan="6" className="admin-empty">No schools found.</td></tr>}
          </tbody></table></div>
        </section>}

        {section === "participants" && <section className="admin-card">
          <div className="admin-card-head"><div><span className="eyebrow dark">SCOUT DIRECTORY</span><h2>Participants</h2></div><button className="admin-primary" onClick={() => openParticipant()}><Plus size={16}/> Add participant</button></div>
          <div className="admin-toolbar"><div className="admin-search"><Search size={16}/><input placeholder="Search participant or school..." value={search} onChange={e => setSearch(e.target.value)}/></div><span>{filteredParticipants.length} participants</span></div>
          <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Participant</th><th>School</th><th>Rank</th><th>Age</th><th>Mobile</th><th>Review</th><th>Guardian</th><th>Actions</th></tr></thead><tbody>
            {filteredParticipants.map(p => <tr key={p._id}><td><b>{p.fullName}</b><small>{p.gender || ""}</small></td><td>{p.school?.schoolName || "—"}</td><td>{p.scoutRank || "—"}</td><td>{p.age || "—"}</td><td>{p.mobileNumber || "—"}</td><td><select value={p.reviewStatus || "Pending"} onChange={async e => { try { await api.patch(`/admin/participants/${p._id}`, { reviewStatus: e.target.value, eligibilityStatus: e.target.value === "Approved" ? "Eligible" : (p.gender === "Female" ? "Needs admin review" : "Pending review") }); message("Participant review updated."); await load(); } catch (err) { fail(err); } }}><option>Pending</option><option>Approved</option><option>Rejected</option></select>{p.gender === "Female" && <small>Eligibility flagged</small>}</td><td>{p.guardianName || "—"}<small>{p.guardianPhone}</small></td><td className="admin-actions"><button onClick={() => openParticipant(p)}><Pencil size={15}/></button><button className="danger" onClick={() => remove(`/admin/participants/${p._id}`, p.fullName)}><Trash2 size={15}/></button></td></tr>)}
            {!filteredParticipants.length && <tr><td colSpan="8" className="admin-empty">No participants yet.</td></tr>}
          </tbody></table></div>
        </section>}

        {section === "events" && <section className="admin-card">
          <div className="admin-card-head"><div><span className="eyebrow dark">PROGRAMME ACTIVITIES</span><h2>Sports & events</h2></div><button className="admin-primary" onClick={() => openEvent()}><Plus size={16}/> Create event</button></div>
          <div className="admin-event-grid">{events.map(ev => <article className="admin-event-card" key={ev._id}><div className="admin-event-top"><span className="admin-pill">{ev.category}</span><span className={`admin-pill ${ev.isActive ? "on" : "off"}`}>{ev.isActive ? "Active" : "Inactive"}</span></div><h3>{ev.name}</h3><p>{ev.description || "No description provided."}</p><small>{ev.date ? new Date(ev.date).toLocaleDateString() : "Date not set"} · {ev.location || "Location not set"}</small><div className="admin-event-points"><span>1st: {ev.positionPoints?.["1"] ?? 100}</span><span>2nd: {ev.positionPoints?.["2"] ?? 75}</span><span>3rd: {ev.positionPoints?.["3"] ?? 50}</span></div><div className="admin-card-actions"><button className="admin-secondary" onClick={() => openEvent(ev)}><Pencil size={14}/> Edit</button><button className="admin-secondary danger-text" onClick={() => remove(`/admin/events/${ev._id}`, ev.name)}><Trash2 size={14}/> Delete</button></div></article>)}
            {!events.length && <p className="admin-empty">No events created. Add the first competition or activity.</p>}</div>
        </section>}

        {section === "scores" && <section className="admin-card">
          <div className="admin-card-head"><div><span className="eyebrow dark">SCORING CENTRE</span><h2>Points & marks</h2></div><button className="admin-primary" onClick={() => openScore()}><Plus size={16}/> Award points</button></div>
          <div className="admin-toolbar"><span>{scores.length} score records · totals recalculate automatically</span></div>
          <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>School</th><th>Activity</th><th>Category</th><th>Marks</th><th>Position</th><th>Points</th><th>Actions</th></tr></thead><tbody>
            {scores.map(s => <tr key={s._id}><td><b>{s.school?.schoolName || "—"}</b></td><td>{s.title}<small>{s.event?.name || s.description || ""}</small></td><td>{s.category}</td><td>{s.marks ?? "—"}{s.maxMarks ? ` / ${s.maxMarks}` : ""}</td><td>{s.position || "—"}</td><td><b className={s.points < 0 ? "negative-points" : "positive-points"}>{s.points}</b></td><td className="admin-actions"><button onClick={() => openScore(s)}><Pencil size={15}/></button><button className="danger" onClick={() => remove(`/admin/scores/${s._id}`, "score record")}><Trash2 size={15}/></button></td></tr>)}
            {!scores.length && <tr><td colSpan="7" className="admin-empty">No scores yet. Award points to start the leaderboard.</td></tr>}
          </tbody></table></div>
        </section>}

        {section === "rankings" && <section className="admin-card">
          <div className="admin-card-head"><div><span className="eyebrow dark">LIVE LEADERBOARD</span><h2>School rankings</h2></div><div className="admin-rank-select"><select value={rankCategory} onChange={e => setRankCategory(e.target.value)}><option>Overall</option><option>Sports</option><option>Scouting</option><option>Achievement</option></select></div></div>
          <p className="admin-helper">Rankings are calculated from saved score records. Editing or deleting points automatically changes totals on refresh.</p>
          <div className="admin-table-wrap"><table className="admin-table ranking-table"><thead><tr><th>Rank</th><th>School</th><th>District</th><th>Score entries</th><th>Total points</th></tr></thead><tbody>
            {leaderboard.map(row => <tr key={row.schoolId}><td><b className="rank-number">#{row.rank}</b></td><td><b>{row.schoolName}</b></td><td>{row.district || "—"}</td><td>{row.scoreEntries}</td><td><b className="positive-points">{row.points.toLocaleString()}</b></td></tr>)}
            {!leaderboard.length && <tr><td colSpan="5" className="admin-empty">No schools have earned points in this ranking yet.</td></tr>}
          </tbody></table></div>
        </section>}

        {section === "certificates" && <section className="admin-card">
          <div className="admin-card-head"><div><span className="eyebrow dark">RECOGNITION</span><h2>Certificates & achievements</h2></div><button className="admin-primary" onClick={() => openCertificate()}><Plus size={16}/> Issue certificate</button></div>
          <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Certificate</th><th>Recipient</th><th>Type</th><th>Issued</th><th>Points</th><th>File</th><th>Actions</th></tr></thead><tbody>
            {certificates.map(c => <tr key={c._id}><td><b>{c.title}</b><small>{c.certificateNumber || "No certificate number"}</small></td><td>{c.recipientType === "participant" ? c.participant?.fullName : c.school?.schoolName}</td><td>{c.recipientType}</td><td>{c.issuedDate ? new Date(c.issuedDate).toLocaleDateString() : "—"}</td><td>{c.pointsAwarded || 0}</td><td>{c.fileUrl ? <a className="admin-link" href={c.fileUrl} target="_blank" rel="noreferrer">Open file ↗</a> : "—"}</td><td className="admin-actions"><button onClick={() => openCertificate(c)}><Pencil size={15}/></button><button className="danger" onClick={() => remove(`/admin/certificates/${c._id}`, c.title)}><Trash2 size={15}/></button></td></tr>)}
            {!certificates.length && <tr><td colSpan="7" className="admin-empty">No certificates issued yet.</td></tr>}
          </tbody></table></div>
        </section>}

        {section === "reports" && <section className="admin-card"><div className="admin-card-head"><div><span className="eyebrow dark">DATA & EXPORTS</span><h2>Programme reports</h2></div></div><div className="admin-report-grid">
          <article><FileText/><h3>Complete data export</h3><p>Download schools, participants, events, score records and certificates as a JSON file.</p><button className="admin-primary" onClick={exportReport}><Download size={15}/> Export all data</button></article>
          <article><TrendingUp/><h3>Leaderboard snapshot</h3><p>Current overall ranking is calculated from all awarded points.</p><strong>{leaderboard.length} ranked schools</strong></article>
          <article><ClipboardList/><h3>Scoring records</h3><p>All point adjustments are recorded and can be reviewed in the Points & marks section.</p><strong>{scores.length} saved records</strong></article>
        </div></section>}

        {section === "activity" && <section className="admin-card"><div className="admin-card-head"><div><span className="eyebrow dark">AUDIT TRAIL</span><h2>Admin activity history</h2></div><span className="admin-pill">{activities.length} recent actions</span></div><div className="admin-activity-list">
          {activities.map(a => <article key={a._id}><span className="activity-mark"><History size={15}/></span><div><b>{a.action}</b><p>{a.details || a.entityType}</p><small>{a.admin?.name || "Admin"} · {new Date(a.createdAt).toLocaleString()}</small></div></article>)}
          {!activities.length && <p className="admin-empty">No admin actions recorded yet.</p>}
        </div></section>}

        {busy && <div className="admin-loading"><RefreshCw size={15}/> Updating live data…</div>}
      </section>
    </main>

    {modal === "school" && <Modal title={editing ? "Edit school" : "Create school account"} onClose={() => setModal("")}>
      <form className="admin-form-grid" onSubmit={saveSchool}>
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
