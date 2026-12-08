
import { useCallback, useEffect, useState } from "react";
import {
  ShieldCheck, Medal, TrendingUp, Plus, RefreshCw,
  Pencil, Trash2, X, Save
} from "lucide-react";
import api from "../api";
import Shell from "../components/Shell";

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

export default function CheckpointDashboard() {
  const [tab, setTab] = useState("scores");
  const [schools, setSchools] = useState([]);
  const [events, setEvents] = useState([]);
  const [scores, setScores] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);
  const [categoryFilter, setCategoryFilter] = useState("Overall");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(blankScore);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [s, e, sc, r] = await Promise.all([
        api.get("/admin/clients"),
        api.get("/admin/events"),
        api.get("/admin/scores"),
        api.get(`/admin/leaderboard${categoryFilter === "Overall" ? "" : `?category=${encodeURIComponent(categoryFilter)}`}`)
      ]);

      setSchools(s.data.profiles || []);
      setEvents(e.data.events || []);
      setScores(sc.data.scores || []);
      setLeaderboard(r.data.leaderboard || []);
    } catch (err) {
      setError(err.response?.data?.message || "Could not load checkpoint data.");
    } finally {
      setLoading(false);
    }
  }, [categoryFilter]);

  useEffect(() => { load(); }, [load]);

  const fail = err => {
    setError(err.response?.data?.message || "Action failed.");
    setNotice("");
  };

  const openScore = score => {
    setEditing(score?._id || null);

    setForm(score
      ? {
          ...blankScore,
          ...score,
          school: score.school?._id || "",
          event: score.event?._id || "",
          marks: score.marks ?? "",
          maxMarks: score.maxMarks ?? "",
          position: score.position ?? ""
        }
      : { ...blankScore });
    setModal(true);
  };

  const saveScore = async e => {
    e.preventDefault();

    try {
      if (editing) {
        await api.patch(`/admin/scores/${editing}`, form);
      } else {
        await api.post("/admin/scores", form);
      }

      setModal(false);
      setNotice("Score saved. Rankings have been updated.");
      setError("");
      await load();
    } catch (err) {
      fail(err);
    }
  };

  const removeScore = async score => {
    if (!window.confirm(`Delete the score record "${score.title}"?`)) return;

    try {
      await api.delete(`/admin/scores/${score._id}`);
      setNotice("Score record deleted.");
      setError("");
      await load();
    } catch (err) {
      fail(err);
    }
  };

  return (
    <Shell admin>
      <main className="admin-layout">
        <aside className="admin-sidebar">
          <div className="admin-side-brand">
            <ShieldCheck size={23}/>
            <span>SCOUT HIKE<small>CHECKPOINT ADMIN</small></span>
          </div>

          <div className="admin-side-label">SCORING</div>

          <button
            className={`admin-nav-item ${tab === "scores" ? "active" : ""}`}
            onClick={() => setTab("scores")}
          >
            <Medal size={17}/> Points & marks
          </button>

          <button
            className={`admin-nav-item ${tab === "rankings" ? "active" : ""}`}
            onClick={() => setTab("rankings")}
          >
            <TrendingUp size={17}/> Rankings
          </button>

          <div className="admin-side-foot">CHECKPOINT MANAGEMENT</div>
        </aside>

        <section className="admin-content">
          <header className="admin-content-head">
            <div>
              <span className="eyebrow dark">ST. SERVATIUS' COLLEGE / CHECKPOINTS</span>
              <h1>{tab === "scores" ? "Points & marks" : "School rankings"}</h1>
            </div>

            <button className="admin-secondary" onClick={load}>
              <RefreshCw size={15}/> Refresh
            </button>
          </header>

          {error && <div className="error admin-alert">{error}</div>}
          {notice && <div className="success admin-alert">{notice}</div>}

          {tab === "scores" && (
            <section className="admin-card">
              <div className="admin-card-head">
                <div>
                  <span className="eyebrow dark">SCORING CENTRE</span>
                  <h2>Checkpoint score records</h2>
                </div>

                <button className="admin-primary" onClick={() => openScore()}>
                  <Plus size={16}/> Award points
                </button>
              </div>

              <div className="admin-toolbar">
                <span>{scores.length} score records</span>
              </div>

              <div className="admin-table-wrap">
                <table className="admin-table">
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
                      <tr key={score._id}>
                        <td><b>{score.school?.schoolName || "—"}</b></td>
                        <td>
                          {score.title}
                          <small>{score.event?.name || score.description || ""}</small>
                        </td>
                        <td>{score.category}</td>
                        <td>
                          {score.marks ?? "—"}
                          {score.maxMarks ? ` / ${score.maxMarks}` : ""}
                        </td>
                        <td>{score.position || "—"}</td>
                        <td>
                          <b className={score.points < 0 ? "negative-points" : "positive-points"}>
                            {score.points}
                          </b>
                        </td>
                        <td className="admin-actions">
                          <button onClick={() => openScore(score)} title="Edit">
                            <Pencil size={15}/>
                          </button>
                          <button
                            className="danger"
                            onClick={() => removeScore(score)}
                            title="Delete"
                          >
                            <Trash2 size={15}/>
                          </button>
                        </td>
                      </tr>
                    ))}

                    {!scores.length && (
                      <tr><td colSpan="7" className="admin-empty">No score records yet.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {tab === "rankings" && (
            <section className="admin-card">
              <div className="admin-card-head">
                <div>
                  <span className="eyebrow dark">LIVE LEADERBOARD</span>
                  <h2>School rankings</h2>
                </div>

                <select value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)}>
                  <option>Overall</option>
                  <option>Sports</option>
                  <option>Scouting</option>
                  <option>Achievement</option>
                </select>
              </div>

              <p className="admin-helper">
                Rankings are calculated using the saved score records.
              </p>

              <div className="admin-table-wrap">
                <table className="admin-table ranking-table">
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
                      <tr key={row.schoolId}>
                        <td><b className="rank-number">#{row.rank}</b></td>
                        <td><b>{row.schoolName}</b></td>
                        <td>{row.district || "—"}</td>
                        <td>{row.scoreEntries}</td>
                        <td><b className="positive-points">{row.points?.toLocaleString()}</b></td>
                      </tr>
                    ))}

                    {!leaderboard.length && (
                      <tr><td colSpan="5" className="admin-empty">No rankings available.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {loading && <div className="admin-loading">Loading checkpoint data...</div>}
        </section>
      </main>

      {modal && (
        <div className="admin-modal-backdrop">
          <section className="admin-modal">
            <div className="admin-modal-head">
              <h2>{editing ? "Edit score" : "Award points / enter marks"}</h2>
              <button className="icon-button" onClick={() => setModal(false)}><X/></button>
            </div>

            <form className="admin-form-grid" onSubmit={saveScore}>
              <label className="admin-field">
                <span>School *</span>
                <select
                  required
                  value={form.school}
                  onChange={e => setForm(f => ({ ...f, school: e.target.value }))}
                >
                  <option value="">Choose school</option>
                  {schools.map(s => (
                    <option key={s._id} value={s._id}>{s.schoolName}</option>
                  ))}
                </select>
              </label>

              <label className="admin-field">
                <span>Event</span>
                <select
                  value={form.event}
                  onChange={e => {
                    const event = events.find(x => x._id === e.target.value);
                    setForm(f => ({
                      ...f,
                      event: e.target.value,
                      category: event?.category || f.category
                    }));
                  }}
                >
                  <option value="">No event</option>
                  {events.map(event => (
                    <option key={event._id} value={event._id}>{event.name}</option>
                  ))}
                </select>
              </label>

              <label className="admin-field">
                <span>Category</span>
                <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}>
                  <option>Sports</option>
                  <option>Scouting</option>
                  <option>Achievement</option>
                </select>
              </label>

              {[
                ["Activity / result title", "title", "text"],
                ["Marks achieved", "marks", "number"],
                ["Maximum marks", "maxMarks", "number"],
                ["Position", "position", "number"],
                ["Manual points", "points", "number"],
                ["Evidence URL", "evidenceUrl", "url"]
              ].map(([label, key, type]) => (
                <label className="admin-field" key={key}>
                  <span>{label}</span>
                  <input
                    type={type}
                    required={key === "title"}
                    value={form[key] ?? ""}
                    onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                  />
                </label>
              ))}

              <label className="admin-field wide">
                <span>Description / reason</span>
                <textarea
                  rows="3"
                  value={form.description}
                  onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                />
              </label>

              <p className="admin-form-note wide">
                Position-based event scoring uses the event's configured points.
                Otherwise, the manual points value is used. Negative points can be used for penalties.
              </p>

              <div className="admin-form-actions">
                <button type="button" className="admin-secondary" onClick={() => setModal(false)}>Cancel</button>
                <button className="admin-primary"><Save size={15}/> Save score</button>
              </div>
            </form>
          </section>
        </div>
      )}
    </Shell>
  );
}
