import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Users, School, Pencil, Trash2, Plus, RefreshCw, MapPin, Phone, ShieldCheck } from "lucide-react";
import api from "../api";
import Shell from "../components/Shell";

const blank = { fullName: "", age: "", gender: "", mobileNumber: "" };

export default function ProfilePage() {
  const [profile, setProfile] = useState(null);
  const [participants, setParticipants] = useState([]);
  const [form, setForm] = useState(blank);
  const [editing, setEditing] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const load = useCallback(async () => {
    setBusy(true);
    setError("");
    try {
      const [schoolRes, peopleRes] = await Promise.all([api.get("/profile/me"), api.get("/profile/participants")]);
      setProfile(schoolRes.data.profile);
      setParticipants(peopleRes.data.participants || []);
    } catch (e) {
      setError(e.response?.data?.message || "Could not load your school profile.");
    } finally { setBusy(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const saveParticipant = async (e) => {
    e.preventDefault();
    setError(""); setMessage("");
    try {
      if (editing) await api.patch(`/profile/participants/${editing}`, form);
      else await api.post("/profile/participants", form);
      setForm(blank); setEditing("");
      setMessage("Participant record saved.");
      await load();
    } catch (e) { setError(e.response?.data?.message || "Could not save participant."); }
  };

  const edit = p => {
    setEditing(p._id);
    setForm({ fullName: p.fullName || "", age: p.age ?? "", gender: p.gender || "", mobileNumber: p.mobileNumber || "" });
    window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
  };

  const remove = async p => {
    if (!window.confirm(`Delete ${p.fullName}'s participant record?`)) return;
    try {
      await api.delete(`/profile/participants/${p._id}`);
      setMessage("Participant deleted.");
      await load();
    } catch (e) { setError(e.response?.data?.message || "Could not delete participant."); }
  };

  return (
    <Shell>
      <main className="portal">
        <div className="portal-heading">
          <div><span className="eyebrow dark">SCHOOL ACCOUNT</span><h1>Your school <em>profile.</em></h1>
            <p>School information and registered Scout Hike participants.</p></div>
          <div className="portal-badge"><School size={28}/><span>SCHOOL<br/>PROFILE</span></div>
        </div>

        {error && <div className="error">{error}</div>}
        {message && <div className="success">{message}</div>}
        {busy && <p className="admin-loading"><RefreshCw size={15}/> Loading profile…</p>}

        {profile && <>
          <section className="profile-card">
            <div className="form-title"><div><span className="eyebrow dark">SCHOOL INFORMATION</span><h2>{profile.schoolName || "School name not added"}</h2></div><span className="status-pill">{profile.status || "Draft"}</span></div>
            <div className="form-grid">
              <div><small className="muted">Address</small><p>{profile.schoolAddress || "Not provided"}</p></div>
              <div><small className="muted">District</small><p>{profile.district || "Not provided"}</p></div>
              <div><small className="muted">Scout group</small><p>{profile.scoutGroup || "Not provided"}</p></div>
              <div><small className="muted">School phone</small><p>{profile.schoolPhone || "Not provided"}</p></div>
              <div><small className="muted">Responsible adult</small><p>{profile.guardianName || "Not provided"}</p></div>
              <div><small className="muted">Contact number</small><p>{profile.guardianPhone || "Not provided"}</p></div>
              <div><small className="muted">Main contact</small><p>{profile.contactPersonName || "Not provided"}</p></div>
              <div><small className="muted">Contact phone</small><p>{profile.contactPersonPhone || "Not provided"}</p></div>
            </div>
            <p><Link className="admin-link" to="/portal">Edit school registration details →</Link></p>
          </section>

          <section className="profile-card" style={{marginTop:22}}>
            <div className="form-title"><div><span className="eyebrow dark">PARTICIPANT REGISTER</span><h2>Registered participants</h2></div><span className="status-pill">{participants.length} participants</span></div>
            {participants.length ? <div className="table-wrap"><table><thead><tr><th>NAME</th><th>AGE</th><th>GENDER</th><th>MOBILE</th><th>ADMIN REVIEW</th><th>ACTIONS</th></tr></thead><tbody>
              {participants.map(p => <tr key={p._id}><td><strong>{p.fullName}</strong></td><td>{p.age ?? "—"}</td><td>{p.gender || "—"}</td><td>{p.mobileNumber || "—"}</td><td><span className="status-pill">{p.reviewStatus || "Pending"}</span>{p.gender === "Female" && <small>Needs admin review</small>}</td><td><button className="icon-button" onClick={() => edit(p)} aria-label="Edit participant"><Pencil size={14}/></button> <button className="icon-button" onClick={() => remove(p)} aria-label="Delete participant"><Trash2 size={14}/></button></td></tr>)}
            </tbody></table></div> : <p className="empty">No participants have been registered yet.</p>}
          </section>

          <section className="profile-card" style={{marginTop:22}}>
            <span className="eyebrow dark">ADD / UPDATE</span><h2>{editing ? "Edit participant" : "Add a participant"}</h2>
            <form onSubmit={saveParticipant}>
              <div className="form-grid">
                <label>Full name *<input required value={form.fullName} onChange={e=>setForm({...form,fullName:e.target.value})}/></label>
                <label>Age<input type="number" min="1" max="100" value={form.age} onChange={e=>setForm({...form,age:e.target.value})}/></label>
                <label>Gender<select value={form.gender} onChange={e=>setForm({...form,gender:e.target.value})}><option value="">Choose gender</option><option value="Male">Male</option><option value="Female">Female</option></select></label>
                <label>Mobile number (optional)<input value={form.mobileNumber} onChange={e=>setForm({...form,mobileNumber:e.target.value})}/></label>
              </div>
              {form.gender === "Female" && <div className="error">This programme is currently boys-only. This record will be flagged for the Admin to review; it will not be silently removed.</div>}
              <p className="muted">New participant records are sent to Admin for review. Admin makes the final eligibility decision.</p>
              <button className="button button-green" disabled={busy}><Plus size={16}/>{editing ? "Save participant" : "Add participant"}</button>
              {editing && <button type="button" className="admin-secondary" onClick={()=>{setEditing("");setForm(blank);}}>Cancel edit</button>}
            </form>
          </section>
        </>}
      </main>
    </Shell>
  );
}
