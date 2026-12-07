
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ShieldCheck, Trophy, TrendingUp, Plus, Pencil, Trash2,
  Search, RefreshCw, X, Check, CalendarDays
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

function Field({ label, children, wide = false }) {
  return (
    <label className={wide ? "admin-field wide" : "admin-field"}>
      <span>{label}</span>
      {children}
    </label>
  );
}

function Input({ label, value, onChange, type = "text" }) {
  return (
    <Field label={label}>
      <input
        type={type}
        value={value ?? ""}
        onChange={e => onChange(e.target.value)}
      />
    </Field>
  );
}

function SelectField({ label, value, onChange, options }) {
  return (
    <Field label={label}>
      <select value={value ?? ""} onChange={e => onChange(e.target.value)}>
        {options.map(option => (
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
        rows="3"
        value={value || ""}
        onChange={e => onChange(e.target.value)}
      />
    </Field>
  );
}

function Modal({ title, onClose, children }) {
  return (
    <div
      className="admin-modal-backdrop"
      onMouseDown={e => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <section className="admin-modal">
        <div className="admin-modal-head">
          <h2>{title}</h2>
          <button type="button" className="icon-button" onClick={onClose}>
            <X size={19} />
          </button>
        </div>
        {children}
      </section>
    </div>
  );
}

export default function EventDashboard() {
  const [section, setSection] = useState("events");
  const [events, setEvents] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);
  const [rankCategory, setRankCategory] = useState("Overall");
  const [search, setSearch] = useState("");

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [eventForm, setEventForm] = useState({ ...blankEvent });

  const load = useCallback(async () => {
    setBusy(true);
    setError("");

    try {
      const [eventResponse, rankingResponse] = await Promise.all([
        api.get("/admin/events"),
        api.get(
          `/admin/leaderboard${
            rankCategory === "Overall"
              ? ""
              : `?category=${encodeURIComponent(rankCategory)}`
          }`
        )
      ]);

      setEvents(eventResponse.data.events || []);
      setLeaderboard(rankingResponse.data.leaderboard || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Could not load event data. Check your admin access and backend."
      );
    } finally {
      setBusy(false);
    }
  }, [rankCategory]);

  useEffect(() => {
    load();
  }, [load]);

  const message = text => {
    setNotice(text);
    setError("");
  };

  const fail = err => {
    setError(
      err.response?.data?.message ||
      "That action could not be completed."
    );
    setNotice("");
  };

  const filteredEvents = useMemo(() => {
    const term = search.toLowerCase();

    return events.filter(event =>
      [
        event.name,
        event.category,
        event.location,
        event.description
      ].join(" ").toLowerCase().includes(term)
    );
  }, [events, search]);

  const filteredLeaderboard = useMemo(() => {
    const term = search.toLowerCase();

    return leaderboard.filter(row =>
      [row.schoolName, row.district]
        .join(" ")
        .toLowerCase()
        .includes(term)
    );
  }, [leaderboard, search]);

  const openEvent = event => {
    setEditing(event?._id || null);

    if (event) {
      const points = event.positionPoints || {};

      setEventForm({
        ...blankEvent,
        ...event,
        date: event.date
          ? new Date(event.date).toISOString().slice(0, 10)
          : "",
        first: points["1"] ?? 100,
        second: points["2"] ?? 75,
        third: points["3"] ?? 50
      });
    } else {
      setEventForm({ ...blankEvent });
    }

    setModal(true);
  };

  const saveEvent = async e => {
    e.preventDefault();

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
        message("Event updated successfully.");
      } else {
        await api.post("/admin/events", payload);
        message("New event created successfully.");
      }

      setModal(false);
      await load();
    } catch (err) {
      fail(err);
    }
  };

  const deleteEvent = async event => {
    if (
      !window.confirm(
        `Delete "${event.name}"? This action cannot be undone.`
      )
    ) {
      return;
    }

    try {
      await api.delete(`/admin/events/${event._id}`);
      message("Event deleted.");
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
            <ShieldCheck size={23} />
            <span>
              SCOUT HIKE
              <small>EVENT CENTRE</small>
            </span>
          </div>

          <div className="admin-side-label">EVENT MANAGEMENT</div>

          <button
            className={`admin-nav-item ${
              section === "events" ? "active" : ""
            }`}
            onClick={() => {
              setSection("events");
              setSearch("");
              setNotice("");
            }}
          >
            <Trophy size={17} />
            <span>Sports & events</span>
            {section === "events" && <span className="nav-current" />}
          </button>

          <button
            className={`admin-nav-item ${
              section === "rankings" ? "active" : ""
            }`}
            onClick={() => {
              setSection("rankings");
              setSearch("");
              setNotice("");
            }}
          >
            <TrendingUp size={17} />
            <span>Rankings</span>
            {section === "rankings" && <span className="nav-current" />}
          </button>

          <div className="admin-side-foot">
            <span className="admin-online-dot" />
            EVENT MANAGEMENT ACCESS
          </div>
        </aside>

        <section className="admin-content">
          <header className="admin-content-head">
            <div>
              <span className="eyebrow dark">
                ST. SERVATIUS' COLLEGE / EVENT MANAGEMENT
              </span>
              <h1>
                {section === "events" ? "Sports & events" : "School rankings"}
              </h1>
            </div>

            <div className="admin-head-actions">
              <span className="admin-secure">
                <ShieldCheck size={15} /> EVENT ADMIN ACCESS
              </span>

              <button className="admin-secondary" onClick={load}>
                <RefreshCw size={15} /> Refresh
              </button>
            </div>
          </header>

          {error && <div className="error admin-alert">{error}</div>}

          {notice && (
            <div className="success admin-alert">
              <Check size={16} /> {notice}
            </div>
          )}

          {section === "events" && (
            <section className="admin-card">
              <div className="admin-card-head">
                <div>
                  <span className="eyebrow dark">PROGRAMME ACTIVITIES</span>
                  <h2>Sports & events</h2>
                </div>

                <button
                  className="admin-primary"
                  onClick={() => openEvent()}
                >
                  <Plus size={16} /> Create event
                </button>
              </div>

              <div className="admin-toolbar">
                <div className="admin-search">
                  <Search size={16} />
                  <input
                    placeholder="Search event, category or location..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                  />
                </div>

                <span>{filteredEvents.length} events</span>
              </div>

              <div className="admin-event-grid">
                {filteredEvents.map(event => (
                  <article className="admin-event-card" key={event._id}>
                    <div className="admin-event-top">
                      <span className="admin-pill">
                        {event.category}
                      </span>

                      <span
                        className={`admin-pill ${
                          event.isActive ? "on" : "off"
                        }`}
                      >
                        {event.isActive ? "Active" : "Inactive"}
                      </span>
                    </div>

                    <h3>{event.name}</h3>

                    <p>
                      {event.description || "No description provided."}
                    </p>

                    <small>
                      <CalendarDays
                        size={13}
                        style={{
                          display: "inline",
                          verticalAlign: "middle"
                        }}
                      />{" "}
                      {event.date
                        ? new Date(event.date).toLocaleDateString()
                        : "Date not set"}
                      {" · "}
                      {event.location || "Location not set"}
                    </small>

                    <div className="admin-event-points">
                      <span>
                        1st: {event.positionPoints?.["1"] ?? 100}
                      </span>
                      <span>
                        2nd: {event.positionPoints?.["2"] ?? 75}
                      </span>
                      <span>
                        3rd: {event.positionPoints?.["3"] ?? 50}
                      </span>
                    </div>

                    <div className="admin-card-actions">
                      <button
                        className="admin-secondary"
                        onClick={() => openEvent(event)}
                      >
                        <Pencil size={14} /> Edit
                      </button>

                      <button
                        className="admin-secondary danger-text"
                        onClick={() => deleteEvent(event)}
                      >
                        <Trash2 size={14} /> Delete
                      </button>
                    </div>
                  </article>
                ))}

                {!filteredEvents.length && (
                  <p className="admin-empty">
                    No events found. Create your first competition or activity.
                  </p>
                )}
              </div>
            </section>
          )}

          {section === "rankings" && (
            <section className="admin-card">
              <div className="admin-card-head">
                <div>
                  <span className="eyebrow dark">LIVE LEADERBOARD</span>
                  <h2>School rankings</h2>
                </div>

                <div className="admin-rank-select">
                  <select
                    value={rankCategory}
                    onChange={e => setRankCategory(e.target.value)}
                  >
                    <option>Overall</option>
                    <option>Sports</option>
                    <option>Scouting</option>
                    <option>Achievement</option>
                  </select>
                </div>
              </div>

              <p className="admin-helper">
                View school rankings calculated from saved scoring records.
              </p>

              <div className="admin-toolbar">
                <div className="admin-search">
                  <Search size={16} />
                  <input
                    placeholder="Search school or district..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                  />
                </div>

                <span>{filteredLeaderboard.length} ranked schools</span>
              </div>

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
                    {filteredLeaderboard.map(row => (
                      <tr key={row.schoolId}>
                        <td>
                          <b className="rank-number">#{row.rank}</b>
                        </td>
                        <td><b>{row.schoolName}</b></td>
                        <td>{row.district || "—"}</td>
                        <td>{row.scoreEntries}</td>
                        <td>
                          <b className="positive-points">
                            {Number(row.points || 0).toLocaleString()}
                          </b>
                        </td>
                      </tr>
                    ))}

                    {!filteredLeaderboard.length && (
                      <tr>
                        <td colSpan="5" className="admin-empty">
                          No schools have earned points yet.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {busy && (
            <div className="admin-loading">
              <RefreshCw size={15} /> Updating event data…
            </div>
          )}
        </section>
      </main>

      {modal && (
        <Modal
          title={editing ? "Edit event" : "Create event"}
          onClose={() => setModal(false)}
        >
          <form className="admin-form-grid" onSubmit={saveEvent}>
            <Input
              label="Event name *"
              value={eventForm.name}
              onChange={v => setEventForm(f => ({ ...f, name: v }))}
            />

            <SelectField
              label="Category"
              value={eventForm.category}
              onChange={v => setEventForm(f => ({ ...f, category: v }))}
              options={["Sports", "Scouting", "Achievement"].map(value => [
                value,
                value
              ])}
            />

            <Input
              label="Date"
              type="date"
              value={eventForm.date}
              onChange={v => setEventForm(f => ({ ...f, date: v }))}
            />

            <Input
              label="Location"
              value={eventForm.location}
              onChange={v => setEventForm(f => ({ ...f, location: v }))}
            />

            <SelectField
              label="Scoring method"
              value={eventForm.scoringMode}
              onChange={v => setEventForm(f => ({ ...f, scoringMode: v }))}
              options={[
                ["manual", "Manual points"],
                ["position", "Automatic by position"],
                ["both", "Manual + automatic"]
              ]}
            />

            <SelectField
              label="Status"
              value={String(eventForm.isActive)}
              onChange={v =>
                setEventForm(f => ({ ...f, isActive: v === "true" }))
              }
              options={[
                ["true", "Active"],
                ["false", "Inactive"]
              ]}
            />

            <Input
              label="1st place points"
              type="number"
              value={eventForm.first}
              onChange={v => setEventForm(f => ({ ...f, first: v }))}
            />

            <Input
              label="2nd place points"
              type="number"
              value={eventForm.second}
              onChange={v => setEventForm(f => ({ ...f, second: v }))}
            />

            <Input
              label="3rd place points"
              type="number"
              value={eventForm.third}
              onChange={v => setEventForm(f => ({ ...f, third: v }))}
            />

            <TextArea
              label="Description"
              value={eventForm.description}
              onChange={v =>
                setEventForm(f => ({ ...f, description: v }))
              }
            />

            <div className="admin-form-actions">
              <button
                type="button"
                className="admin-secondary"
                onClick={() => setModal(false)}
              >
                Cancel
              </button>

              <button className="admin-primary">
                <Check size={15} /> Save event
              </button>
            </div>
          </form>
        </Modal>
      )}
    </Shell>
  );
}
