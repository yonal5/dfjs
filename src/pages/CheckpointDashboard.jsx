import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ShieldCheck, Medal, TrendingUp, Search, RefreshCw,
  Plus, Pencil, Trash2, X, Check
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

export default function CheckpointDashboard() {
  const [section, setSection] = useState("scores");

  const [schools, setSchools] = useState([]);
  const [events, setEvents] = useState([]);
  const [scores, setScores] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);

  const [rankCategory, setRankCategory] = useState("Overall");
  const [search, setSearch] = useState("");

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [modal, setModal] = useState("");
  const [editing, setEditing] = useState(null);
  const [scoreForm, setScoreForm] = useState(blankScore);

  const load = useCallback(async () => {
    setBusy(true);
    setError("");

    try {
      const [schoolResponse, eventResponse, scoreResponse, rankResponse] =
        await Promise.all([
          api.get("/admin/clients"),
          api.get("/admin/events"),
          api.get("/admin/scores"),
          api.get(
            `/admin/leaderboard${
              rankCategory === "Overall"
                ? ""
                : `?category=${encodeURIComponent(rankCategory)}`
            }`
          )
        ]);

      setSchools(schoolResponse.data.profiles || []);
      setEvents(eventResponse.data.events || []);
      setScores(scoreResponse.data.scores || []);
      setLeaderboard(rankResponse.data.leaderboard || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Could not load checkpoint data. Check your admin access and backend."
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
    setError(err.response?.data?.message || "That action could not be completed.");
    setNotice("");
  };

  const filteredScores = useMemo(() => {
    const term = search.toLowerCase();

    return scores.filter(score =>
      [
        score.school?.schoolName,
        score.title,
        score.event?.name,
        score.category,
        score.description
      ].join(" ").toLowerCase().includes(term)
    );
  }, [scores, search]);

  const filteredLeaderboard = useMemo(() => {
    const term = search.toLowerCase();

    return leaderboard.filter(row =>
      [row.schoolName, row.district]
        .join(" ")
        .toLowerCase()
        .includes(term)
    );
  }, [leaderboard, search]);

  const openScore = score => {
    setEditing(score?._id || null);

    setScoreForm(
      score
        ? {
            ...blankScore,
            ...score,
            school: score.school?._id || score.school || "",
            event: score.event?._id || score.event || "",
            marks: score.marks ?? "",
            maxMarks: score.maxMarks ?? "",
            position: score.position ?? ""
          }
        : { ...blankScore }
    );

    setModal("score");
  };

  const saveScore = async e => {
    e.preventDefault();

    const payload = {
      ...scoreForm,
      marks: scoreForm.marks === "" ? undefined : Number(scoreForm.marks),
      maxMarks:
        scoreForm.maxMarks === "" ? undefined : Number(scoreForm.maxMarks),
      position:
        scoreForm.position === "" ? undefined : Number(scoreForm.position),
      points: Number(scoreForm.points || 0)
    };

    try {
      if (editing) {
        await api.patch(`/admin/scores/${editing}`, payload);
        message("Score updated successfully.");
      } else {
        await api.post("/admin/scores", payload);
        message("Points and marks saved. Rankings have been updated.");
      }

      setModal("");
      await load();
    } catch (err) {
      fail(err);
    }
  };

  const removeScore = async score => {
    if (
      !window.confirm(
        `Delete the score record "${score.title}"? This action cannot be undone.`
      )
    ) {
      return;
    }

    try {
      await api.delete(`/admin/scores/${score._id}`);
      message("Score record deleted. Rankings have been updated.");
      await load();
    } catch (err) {
      fail(err);
    }
  };

  const schoolOptions = schools.map(school => [
    school._id,
    school.schoolName || "Unnamed school"
  ]);

  const eventOptions = events.map(event => [
    event._id,
    event.name || "Unnamed event"
  ]);

  return (
    <Shell admin>
      <main className="admin-layout">
        <aside className="admin-sidebar">
          <div className="admin-side-brand">
            <ShieldCheck size={23} />
            <span>
              SCOUT HIKE
              <small>CHECKPOINT CENTRE</small>
            </span>
          </div>

          <div className="admin-side-label">ASSESSMENT</div>

          <button
            className={`admin-nav-item ${
              section === "scores" ? "active" : ""
            }`}
            onClick={() => {
              setSection("scores");
              setSearch("");
              setNotice("");
            }}
          >
            <Medal size={17} />
            <span>Points & marks</span>
            {section === "scores" && <span className="nav-current" />}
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
            CHECKPOINT ASSESSMENT
          </div>
        </aside>

        <section className="admin-content">
          <header className="admin-content-head">
            <div>
              <span className="eyebrow dark">
                ST. SERVATIUS' COLLEGE / CHECKPOINT ASSESSMENT
              </span>
              <h1>
                {section === "scores" ? "Points & marks" : "School rankings"}
              </h1>
            </div>

            <div className="admin-head-actions">
              <span className="admin-secure">
                <ShieldCheck size={15} /> CHECKPOINT ACCESS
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

          {section === "scores" && (
            <section className="admin-card">
              <div className="admin-card-head">
                <div>
                  <span className="eyebrow dark">SCORING CENTRE</span>
                  <h2>Points & marks</h2>
                </div>

                <button className="admin-primary" onClick={() => openScore()}>
                  <Plus size={16} /> Award points
                </button>
              </div>

              <div className="admin-toolbar">
                <div className="admin-search">
                  <Search size={16} />
                  <input
                    placeholder="Search school, activity or category..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                  />
                </div>

                <span>
                  {filteredScores.length} score records · totals recalculate
                  automatically
                </span>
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
                    {filteredScores.map(score => (
                      <tr key={score._id}>
                        <td>
                          <b>{score.school?.schoolName || "—"}</b>
                        </td>

                        <td>
                          {score.title}
                          <small>
                            {score.event?.name || score.description || ""}
                          </small>
                        </td>

                        <td>{score.category}</td>

                        <td>
                          {score.marks ?? "—"}
                          {score.maxMarks ? ` / ${score.maxMarks}` : ""}
                        </td>

                        <td>{score.position || "—"}</td>

                        <td>
                          <b
                            className={
                              score.points < 0
                                ? "negative-points"
                                : "positive-points"
                            }
                          >
                            {score.points}
                          </b>
                        </td>

                        <td className="admin-actions">
                          <button onClick={() => openScore(score)}>
                            <Pencil size={15} />
                          </button>

                          <button
                            className="danger"
                            onClick={() => removeScore(score)}
                          >
                            <Trash2 size={15} />
                          </button>
                        </td>
                      </tr>
                    ))}

                    {!filteredScores.length && (
                      <tr>
                        <td colSpan="7" className="admin-empty">
                          No score records found. Award points to start the
                          leaderboard.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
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
                Rankings are calculated from saved score records. Editing or
                deleting points automatically changes totals after refreshing.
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

                        <td>
                          <b>{row.schoolName}</b>
                        </td>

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
                          No schools have earned points in this ranking yet.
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
              <RefreshCw size={15} /> Updating checkpoint data…
            </div>
          )}
        </section>
      </main>

      {modal === "score" && (
        <Modal
          title={editing ? "Edit score / points" : "Award points or enter marks"}
          onClose={() => setModal("")}
        >
          <form className="admin-form-grid" onSubmit={saveScore}>
            <SelectField
              label="School *"
              value={scoreForm.school}
              onChange={v => setScoreForm(f => ({ ...f, school: v }))}
              options={[["", "Choose school"], ...schoolOptions]}
            />

            <SelectField
              label="Event (optional)"
              value={scoreForm.event}
              onChange={v => {
                const selectedEvent = events.find(event => event._id === v);

                setScoreForm(f => ({
                  ...f,
                  event: v,
                  category: selectedEvent?.category || f.category
                }));
              }}
              options={[["", "No event"], ...eventOptions]}
            />

            <SelectField
              label="Category"
              value={scoreForm.category}
              onChange={v => setScoreForm(f => ({ ...f, category: v }))}
              options={["Sports", "Scouting", "Achievement"].map(value => [
                value,
                value
              ])}
            />

            <Input
              label="Activity / result title *"
              value={scoreForm.title}
              onChange={v => setScoreForm(f => ({ ...f, title: v }))}
            />

            <Input
              label="Marks achieved"
              type="number"
              value={scoreForm.marks}
              onChange={v => setScoreForm(f => ({ ...f, marks: v }))}
            />

            <Input
              label="Maximum marks"
              type="number"
              value={scoreForm.maxMarks}
              onChange={v => setScoreForm(f => ({ ...f, maxMarks: v }))}
            />

            <Input
              label="Position (1, 2, 3...)"
              type="number"
              value={scoreForm.position}
              onChange={v => setScoreForm(f => ({ ...f, position: v }))}
            />

            <Input
              label="Points to award (manual)"
              type="number"
              value={scoreForm.points}
              onChange={v => setScoreForm(f => ({ ...f, points: v }))}
            />

            <Input
              label="Evidence URL (optional)"
              value={scoreForm.evidenceUrl}
              onChange={v => setScoreForm(f => ({ ...f, evidenceUrl: v }))}
            />

            <TextArea
              label="Description / reason"
              value={scoreForm.description}
              onChange={v =>
                setScoreForm(f => ({ ...f, description: v }))
              }
            />

            <p className="admin-form-note wide">
              If an event uses position-based scoring, a configured position
              (1st, 2nd or 3rd) automatically selects its points. Otherwise,
              the manual points value is used. Negative points are allowed
              for penalties.
            </p>

            <div className="admin-form-actions">
              <button
                type="button"
                className="admin-secondary"
                onClick={() => setModal("")}
              >
                Cancel
              </button>

              <button className="admin-primary">
                <Check size={15} /> Save score
              </button>
            </div>
          </form>
        </Modal>
      )}
    </Shell>
  );
}
