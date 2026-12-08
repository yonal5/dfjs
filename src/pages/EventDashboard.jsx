
import { useCallback, useEffect, useState } from "react";
import {
  ShieldCheck, Trophy, TrendingUp, Plus, RefreshCw,
  Pencil, Trash2, X, Save, CalendarDays
} from "lucide-react";
import api from "../api";
import Shell from "../components/Shell";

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

export default function EventDashboard() {
  const [tab, setTab] = useState("events");
  const [events, setEvents] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);
  const [category, setCategory] = useState("Overall");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(blankEvent);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [e, r] = await Promise.all([
        api.get("/admin/events"),
        api.get(`/admin/leaderboard${category === "Overall" ? "" : `?category=${encodeURIComponent(category)}`}`)
      ]);

      setEvents(e.data.events || []);
      setLeaderboard(r.data.leaderboard || []);
    } catch (err) {
      setError(err.response?.data?.message || "Could not load event data.");
    } finally {
      setLoading(false);
    }
  }, [category]);

  useEffect(() => { load(); }, [load]);

  const fail = err => {
    setError(err.response?.data?.message || "Action failed.");
    setNotice("");
  };

  const openEvent = event => {
    setEditing(event?._id || null);
    const points = event?.positionPoints || {};

    setForm(event
      ? {
          ...blankEvent,
          ...event,
          date: event.date ? new Date(event.date).toISOString().slice(0, 10) : "",
          first: points["1"] ?? 100,
          second: points["2"] ?? 75,
          third: points["3"] ?? 50
        }
      : { ...blankEvent });

    setModal(true);
  };

  const saveEvent = async e => {
    e.preventDefault();

    const payload = {
      ...form,
      positionPoints: {
        "1": Number(form.first),
        "2": Number(form.second),
        "3": Number(form.third)
      }
    };

    delete payload.first;
    delete payload.second;
    delete payload.third;

    try {
      if (editing) {
        await api.patch(`/admin/events/${editing}`, payload);
        setNotice("Event updated.");
      } else {
        await api.post("/admin/events", payload);
        setNotice("Event created.");
      }

      setError("");
      setModal(false);
      await load();
    } catch (err) {
      fail(err);
    }
  };

  const removeEvent = async event => {
    if (!window.confirm(`Delete ${event.name}?`)) return;

    try {
      await api.delete(`/admin/events/${event._id}`);
      setNotice("Event deleted.");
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
            <span>SCOUT HIKE<small>EVENT ADMIN</small></span>
          </div>

          <div className="admin-side-label">EVENT MANAGEMENT</div>

          <button
            className={`admin-nav-item ${tab === "events" ? "active" : ""}`}
            onClick={() => setTab("events")}
          >
            <Trophy size={17}/> Sports & events
          </button>

          <button
            className={`admin-nav-item ${tab === "rankings" ? "active" : ""}`}
            onClick={() => setTab("rankings")}
          >
            <TrendingUp size={17}/> Rankings
          </button>

          <div className="admin-side-foot">EVENT MANAGEMENT</div>
        </aside>

        <section className="admin-content">
          <header className="admin-content-head">
            <div>
              <span className="eyebrow dark">ST. SERVATIUS' COLLEGE / EVENTS</span>
              <h1>{tab === "events" ? "Sports & events" : "Event rankings"}</h1>
            </div>

            <button className="admin-secondary" onClick={load}>
              <RefreshCw size={15}/> Refresh
            </button>
          </header>

          {error && <div className="error admin-alert">{error}</div>}
          {notice && <div className="success admin-alert">{notice}</div>}

          {tab === "events" && (
            <section className="admin-card">
              <div className="admin-card-head">
                <div>
                  <span className="eyebrow dark">PROGRAMME ACTIVITIES</span>
                  <h2>Manage competitions and events</h2>
                </div>
                <button className="admin-primary" onClick={() => openEvent()}>
                  <Plus size={16}/> Create event
                </button>
              </div>

              <div className="admin-event-grid">
                {events.map(event => (
                  <article className="admin-event-card" key={event._id}>
                    <div className="admin-event-top">
                      <span className="admin-pill">{event.category}</span>
                      <span className={`admin-pill ${event.isActive ? "on" : "off"}`}>
                        {event.isActive ? "Active" : "Inactive"}
                      </span>
                    </div>

                    <h3>{event.name}</h3>
                    <p>{event.description || "No description provided."}</p>

                    <small>
                      <CalendarDays size={13}/>
                      {event.date ? new Date(event.date).toLocaleDateString() : "Date not set"}
                      {" · "}
                      {event.location || "Location not set"}
                    </small>

                    <div className="admin-event-points">
                      <span>1st: {event.positionPoints?.["1"] ?? 100}</span>
                      <span>2nd: {event.positionPoints?.["2"] ?? 75}</span>
                      <span>3rd: {event.positionPoints?.["3"] ?? 50}</span>
                    </div>

                    <div className="admin-card-actions">
                      <button className="admin-secondary" onClick={() => openEvent(event)}>
                        <Pencil size={14}/> Edit
                      </button>
                      <button
                        className="admin-secondary danger-text"
                        onClick={() => removeEvent(event)}
                      >
                        <Trash2 size={14}/> Delete
                      </button>
                    </div>
                  </article>
                ))}

                {!events.length && <p className="admin-empty">No events created yet.</p>}
              </div>
            </section>
          )}

          {tab === "rankings" && (
            <section className="admin-card">
              <div className="admin-card-head">
                <div>
                  <span className="eyebrow dark">LEADERBOARD</span>
                  <h2>School rankings</h2>
                </div>

                <select value={category} onChange={e => setCategory(e.target.value)}>
                  <option>Overall</option>
                  <option>Sports</option>
                  <option>Scouting</option>
                  <option>Achievement</option>
                </select>
              </div>

              <p className="admin-helper">
                Rankings are calculated from saved scoring records.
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
                      <tr><td colSpan="5" className="admin-empty">No ranking data available.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {loading && <div className="admin-loading">Loading event data...</div>}
        </section>
      </main>

      {modal && (
        <div className="admin-modal-backdrop">
          <section className="admin-modal">
            <div className="admin-modal-head">
              <h2>{editing ? "Edit event" : "Create event"}</h2>
              <button className="icon-button" onClick={() => setModal(false)}><X/></button>
            </div>

            <form className="admin-form-grid" onSubmit={saveEvent}>
              <label className="admin-field">
                <span>Event name *</span>
                <input required value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}/>
              </label>

              <label className="admin-field">
                <span>Category</span>
                <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}>
                  <option>Sports</option>
                  <option>Scouting</option>
                  <option>Achievement</option>
                </select>
              </label>

              <label className="admin-field">
                <span>Date</span>
                <input type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))}/>
              </label>

              <label className="admin-field">
                <span>Location</span>
                <input value={form.location} onChange={e => setForm(f => ({ ...f, location: e.target.value }))}/>
              </label>

              <label className="admin-field">
                <span>Scoring method</span>
                <select value={form.scoringMode} onChange={e => setForm(f => ({ ...f, scoringMode: e.target.value }))}>
                  <option value="manual">Manual points</option>
                  <option value="position">Automatic by position</option>
                  <option value="both">Manual + automatic</option>
                </select>
              </label>

              <label className="admin-field">
                <span>Status</span>
                <select value={String(form.isActive)} onChange={e => setForm(f => ({ ...f, isActive: e.target.value === "true" }))}>
                  <option value="true">Active</option>
                  <option value="false">Inactive</option>
                </select>
              </label>

              {["first", "second", "third"].map((key, i) => (
                <label className="admin-field" key={key}>
                  <span>{i + 1}{["st", "nd", "rd"][i]} place points</span>
                  <input
                    type="number"
                    value={form[key]}
                    onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                  />
                </label>
              ))}

              <label className="admin-field wide">
                <span>Description</span>
                <textarea rows="3" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))}/>
              </label>

              <div className="admin-form-actions">
                <button type="button" className="admin-secondary" onClick={() => setModal(false)}>Cancel</button>
                <button className="admin-primary"><Save size={15}/> Save event</button>
              </div>
            </form>
          </section>
        </div>
      )}
    </Shell>
  );
}
