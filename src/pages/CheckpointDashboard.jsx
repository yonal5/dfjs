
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
      <main className="mx-auto grid w-[95%] max-w-[1500px] gap-6 py-7 lg:grid-cols-[240px_minmax(0,1fr)]">
        <aside className="flex flex-col gap-3 rounded-2xl bg-[#20291f] p-4 text-white">
          <div className="flex items-center gap-3 font-bold [&_small]:block [&_small]:text-xs [&_small]:text-white/60">
            <ShieldCheck size={23}/>
            <span>SCOUT HIKE<small>CHECKPOINT ADMIN</small></span>
          </div>

          <div className="mt-4 text-xs tracking-widest text-[#d9a621]">SCORING</div>

          <button
            className={`flex items-center gap-2 rounded-lg p-3 text-left text-sm ${tab === "scores" ? "bg-white/15 text-[#d9a621]" : "hover:bg-white/10"}`}
            onClick={() => setTab("scores")}
          >
            <Medal size={17}/> Points & marks
          </button>

          <button
            className={`flex items-center gap-2 rounded-lg p-3 text-left text-sm ${tab === "rankings" ? "bg-white/15 text-[#d9a621]" : "hover:bg-white/10"}`}
            onClick={() => setTab("rankings")}
          >
            <TrendingUp size={17}/> Rankings
          </button>

          <div className="mt-8 text-xs text-white/50">CHECKPOINT MANAGEMENT</div>
        </aside>

        <section className="min-w-0 space-y-5">
          <header className="flex flex-wrap items-center justify-between gap-4 [&_h1]:text-3xl [&_h1]:font-bold">
            <div>
              <span className="block text-xs font-bold uppercase tracking-widest text-[#92702d]">ST. SERVATIUS' COLLEGE / CHECKPOINTS</span>
              <h1>{tab === "scores" ? "Points & marks" : "School rankings"}</h1>
            </div>

            <button className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#deded4] bg-white px-4 py-2 text-sm font-semibold hover:bg-[#f5f3eb]" onClick={load}>
              <RefreshCw size={15}/> Refresh
            </button>
          </header>

          {error && <div className="rounded-lg bg-red-50 p-4 text-red-700">{error}</div>}
          {notice && <div className="rounded-lg bg-green-50 p-4 text-green-800">{notice}</div>}

          {tab === "scores" && (
            <section className="rounded-2xl border border-[#deded4] bg-white p-5 shadow-sm sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-4 mb-5 [&_h2]:text-xl [&_h2]:font-bold">
                <div>
                  <span className="block text-xs font-bold uppercase tracking-widest text-[#92702d]">SCORING CENTRE</span>
                  <h2>Checkpoint score records</h2>
                </div>

                <button className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#20291f] px-4 py-3 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-50" onClick={() => openScore()}>
                  <Plus size={16}/> Award points
                </button>
              </div>

              <div className="mb-3 text-sm text-gray-500">
                <span>{scores.length} score records</span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[680px] border-collapse text-left text-sm [&_th]:bg-[#f5f3eb] [&_th]:p-3 [&_td]:border-b [&_td]:border-[#eee] [&_td]:p-3 [&_small]:block [&_small]:text-gray-500">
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
                          <b className={score.points < 0 ? "font-bold text-red-700" : "font-bold text-green-700"}>
                            {score.points}
                          </b>
                        </td>
                        <td className="whitespace-nowrap [&_button]:mr-2 [&_button]:p-2">
                          <button onClick={() => openScore(score)} title="Edit">
                            <Pencil size={15}/>
                          </button>
                          <button
                            className="inline-flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-red-700 hover:bg-red-100"
                            onClick={() => removeScore(score)}
                            title="Delete"
                          >
                            <Trash2 size={15}/>
                          </button>
                        </td>
                      </tr>
                    ))}

                    {!scores.length && (
                      <tr><td colSpan="7" className="py-8 text-center text-gray-500">No score records yet.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {tab === "rankings" && (
            <section className="rounded-2xl border border-[#deded4] bg-white p-5 shadow-sm sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-4 mb-5 [&_h2]:text-xl [&_h2]:font-bold">
                <div>
                  <span className="block text-xs font-bold uppercase tracking-widest text-[#92702d]">LIVE LEADERBOARD</span>
                  <h2>School rankings</h2>
                </div>

                <select className="w-full min-w-0 rounded-lg border border-[#deded4] bg-white px-3 py-3 text-sm font-normal outline-none focus:border-[#92702d]" value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)}>
                  <option>Overall</option>
                  <option>Sports</option>
                  <option>Scouting</option>
                  <option>Achievement</option>
                </select>
              </div>

              <p className="mb-4 text-sm text-gray-500">
                Rankings are calculated using the saved score records.
              </p>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[680px] border-collapse text-left text-sm [&_th]:bg-[#f5f3eb] [&_th]:p-3 [&_td]:border-b [&_td]:border-[#eee] [&_td]:p-3 [&_small]:block [&_small]:text-gray-500">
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
                        <td><b className="text-lg font-bold text-[#92702d]">#{row.rank}</b></td>
                        <td><b>{row.schoolName}</b></td>
                        <td>{row.district || "—"}</td>
                        <td>{row.scoreEntries}</td>
                        <td><b className="font-bold text-green-700">{row.points?.toLocaleString()}</b></td>
                      </tr>
                    ))}

                    {!leaderboard.length && (
                      <tr><td colSpan="5" className="py-8 text-center text-gray-500">No rankings available.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {loading && <div className="p-4 text-center text-sm text-gray-500">Loading checkpoint data...</div>}
        </section>
      </main>

      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 p-4">
          <section className="rounded-2xl border border-[#deded4] bg-white p-5 shadow-sm sm:p-7 max-h-[90vh] w-full max-w-3xl overflow-y-auto">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-5 [&_h2]:text-xl [&_h2]:font-bold">
              <h2>{editing ? "Edit score" : "Award points / enter marks"}</h2>
              <button className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#deded4] bg-white px-4 py-2 text-sm font-semibold hover:bg-[#f5f3eb]" onClick={() => setModal(false)}><X/></button>
            </div>

            <form className="grid grid-cols-1 gap-4 sm:grid-cols-2" onSubmit={saveScore}>
              <label className="grid gap-2 text-sm font-semibold">
                <span>School *</span>
                <select className="w-full min-w-0 rounded-lg border border-[#deded4] bg-white px-3 py-3 text-sm font-normal outline-none focus:border-[#92702d]"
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

              <label className="grid gap-2 text-sm font-semibold">
                <span>Event</span>
                <select className="w-full min-w-0 rounded-lg border border-[#deded4] bg-white px-3 py-3 text-sm font-normal outline-none focus:border-[#92702d]"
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

              <label className="grid gap-2 text-sm font-semibold">
                <span>Category</span>
                <select className="w-full min-w-0 rounded-lg border border-[#deded4] bg-white px-3 py-3 text-sm font-normal outline-none focus:border-[#92702d]" value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}>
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
                <label className="grid gap-2 text-sm font-semibold" key={key}>
                  <span>{label}</span>
                  <input className="w-full min-w-0 rounded-lg border border-[#deded4] bg-white px-3 py-3 text-sm font-normal outline-none focus:border-[#92702d]"
                    type={type}
                    required={key === "title"}
                    value={form[key] ?? ""}
                    onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                  />
                </label>
              ))}

              <label className="grid gap-2 text-sm font-semibold sm:col-span-2">
                <span>Description / reason</span>
                <textarea className="w-full min-w-0 rounded-lg border border-[#deded4] bg-white px-3 py-3 text-sm font-normal outline-none focus:border-[#92702d]"
                  rows="3"
                  value={form.description}
                  onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                />
              </label>

              <p className="sm:col-span-2 rounded-lg bg-[#f5f3eb] p-3 text-sm text-gray-500">
                Position-based event scoring uses the event's configured points.
                Otherwise, the manual points value is used. Negative points can be used for penalties.
              </p>

              <div className="flex justify-end gap-3 sm:col-span-2">
                <button type="button" className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#deded4] bg-white px-4 py-2 text-sm font-semibold hover:bg-[#f5f3eb]" onClick={() => setModal(false)}>Cancel</button>
                <button className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#20291f] px-4 py-3 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-50"><Save size={15}/> Save score</button>
              </div>
            </form>
          </section>
        </div>
      )}
    </Shell>
  );
}
