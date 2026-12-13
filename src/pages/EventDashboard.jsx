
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
      <main className="mx-auto grid w-full max-w-[1600px] gap-5 px-4 py-6 sm:px-6 lg:grid-cols-[240px_minmax(0,1fr)] lg:px-8 lg:py-8">
        <aside className="flex min-w-0 flex-col gap-2 self-start rounded-2xl bg-scout-primary p-4 text-scout-surface lg:sticky lg:top-24">
          <div className="mb-3 flex items-center gap-3 border-b border-white/10 pb-4 text-sm font-bold text-scout-accent [&_small]:mt-1 [&_small]:block [&_small]:text-[10px] [&_small]:tracking-widest [&_small]:text-white/60">
            <ShieldCheck size={23}/>
            <span>SCOUT HIKE<small>EVENT ADMIN</small></span>
          </div>

          <div className="px-3 py-2 text-[10px] font-bold tracking-widest text-white/50">EVENT MANAGEMENT</div>

          <button
            className={`flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold transition-colors ${tab === "events" ? "bg-scout-accent/15 text-scout-accent" : "text-white/80 hover:bg-white/10"}`}
            onClick={() => setTab("events")}
          >
            <Trophy size={17}/> Sports & events
          </button>

          <button
            className={`flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold transition-colors ${tab === "rankings" ? "bg-scout-accent/15 text-scout-accent" : "text-white/80 hover:bg-white/10"}`}
            onClick={() => setTab("rankings")}
          >
            <TrendingUp size={17}/> Rankings
          </button>

          <div className="mt-3 border-t border-white/10 px-3 pt-4 text-[10px] tracking-widest text-white/40">EVENT MANAGEMENT</div>
        </aside>

        <section className="min-w-0 space-y-5">
          <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-scout-primary p-5 text-white sm:p-7 [&_h1]:mt-2 [&_h1]:text-3xl [&_h1]:font-bold sm:[&_h1]:text-4xl ">
            <div>
              <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-scout-accent">ST. SERVATIUS' COLLEGE / EVENTS</span>
              <h1>{tab === "events" ? "Sports & events" : "Event rankings"}</h1>
            </div>

            <button className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-scout-border bg-white px-4 py-3 text-sm font-semibold text-scout-secondary transition-colors hover:bg-scout-surface disabled:opacity-50" onClick={load}>
              <RefreshCw size={15}/> Refresh
            </button>
          </header>

          {error && <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800 my-3">{error}</div>}
          {notice && <div className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800 my-3">{notice}</div>}

          {tab === "events" && (
            <section className="min-w-0 rounded-2xl border border-scout-border bg-white p-5 shadow-sm sm:p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4 [&_h2]:mt-1 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-scout-primary [&>select]:rounded-xl [&>select]:border [&>select]:border-scout-border [&>select]:bg-white [&>select]:p-3">
                <div>
                  <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-scout-brown ">PROGRAMME ACTIVITIES</span>
                  <h2>Manage competitions and events</h2>
                </div>
                <button className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-scout-primary px-4 py-3 text-sm font-bold text-white transition-colors hover:bg-[#273426] disabled:cursor-not-allowed disabled:opacity-50" onClick={() => openEvent()}>
                  <Plus size={16}/> Create event
                </button>
              </div>

              <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
                {events.map(event => (
                  <article className="flex min-w-0 flex-col gap-4 rounded-xl border border-scout-border bg-scout-surface/50 p-4 [&>h3]:break-words [&>h3]:text-lg [&>h3]:font-bold [&>p]:break-words [&>p]:text-sm [&>p]:leading-relaxed [&>p]:text-scout-muted [&>small]:flex [&>small]:flex-wrap [&>small]:items-center [&>small]:gap-1.5 [&>small]:text-xs [&>small]:text-scout-muted" key={event._id}>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex rounded-full bg-scout-surface px-3 py-1 text-xs font-semibold text-scout-brown">{event.category}</span>
                      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${event.isActive ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-600"}`}>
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

                    <div className="grid grid-cols-3 gap-2 [&>span]:rounded-lg [&>span]:bg-white [&>span]:p-2 [&>span]:text-center [&>span]:text-xs [&>span]:font-semibold">
                      <span>1st: {event.positionPoints?.["1"] ?? 100}</span>
                      <span>2nd: {event.positionPoints?.["2"] ?? 75}</span>
                      <span>3rd: {event.positionPoints?.["3"] ?? 50}</span>
                    </div>

                    <div className="mt-auto flex flex-wrap items-center gap-2 border-t border-scout-border pt-4">
                      <button className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-scout-border bg-white px-4 py-3 text-sm font-semibold text-scout-secondary transition-colors hover:bg-scout-surface disabled:opacity-50" onClick={() => openEvent(event)}>
                        <Pencil size={14}/> Edit
                      </button>
                      <button
                        className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-scout-border bg-white px-4 py-3 text-sm font-semibold text-scout-secondary transition-colors hover:bg-scout-surface disabled:opacity-50 !text-red-700 hover:!bg-red-50"
                        onClick={() => removeEvent(event)}
                      >
                        <Trash2 size={14}/> Delete
                      </button>
                    </div>
                  </article>
                ))}

                {!events.length && <p className="col-span-full p-8 text-center text-sm text-scout-muted">No events created yet.</p>}
              </div>
            </section>
          )}

          {tab === "rankings" && (
            <section className="min-w-0 rounded-2xl border border-scout-border bg-white p-5 shadow-sm sm:p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4 [&_h2]:mt-1 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-scout-primary [&>select]:rounded-xl [&>select]:border [&>select]:border-scout-border [&>select]:bg-white [&>select]:p-3">
                <div>
                  <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-scout-brown ">LEADERBOARD</span>
                  <h2>School rankings</h2>
                </div>

                <select value={category} onChange={e => setCategory(e.target.value)}>
                  <option>Overall</option>
                  <option>Sports</option>
                  <option>Scouting</option>
                  <option>Achievement</option>
                </select>
              </div>

              <p className="text-sm leading-relaxed text-scout-muted">
                Rankings are calculated from saved scoring records.
              </p>

              <div className="w-full overflow-x-auto rounded-xl border border-scout-border">
                <table className="w-full min-w-[620px] border-collapse text-left text-sm [&_thead]:bg-scout-surface [&_th]:whitespace-nowrap [&_th]:px-4 [&_th]:py-3 [&_th]:text-xs [&_th]:font-bold [&_th]:text-scout-brown [&_td]:border-t [&_td]:border-scout-border/60 [&_td]:px-4 [&_td]:py-4 [&_tbody_tr:hover]:bg-scout-surface/50 ">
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
                        <td><b className="inline-flex min-w-9 items-center justify-center rounded-lg bg-scout-surface px-2 py-1 text-scout-brown">#{row.rank}</b></td>
                        <td><b>{row.schoolName}</b></td>
                        <td>{row.district || "—"}</td>
                        <td>{row.scoreEntries}</td>
                        <td><b className="font-bold text-green-700">{row.points?.toLocaleString()}</b></td>
                      </tr>
                    ))}

                    {!leaderboard.length && (
                      <tr><td colSpan="5" className="col-span-full p-8 text-center text-sm text-scout-muted">No ranking data available.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {loading && <div className="rounded-xl border border-scout-border bg-white p-4 text-center text-sm text-scout-muted">Loading event data...</div>}
        </section>
      </main>

      {modal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/60 p-4 backdrop-blur-sm">
          <section className="my-auto max-h-[90dvh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl sm:p-7">
            <div className="mb-5 flex items-center justify-between gap-3 border-b border-scout-border pb-4 [&_h2]:text-xl [&_h2]:font-bold">
              <h2>{editing ? "Edit event" : "Create event"}</h2>
              <button type="button" aria-label="Close event editor" className="grid h-10 w-10 shrink-0 cursor-pointer place-items-center rounded-xl bg-scout-surface text-scout-primary hover:bg-gray-200" onClick={() => setModal(false)}><X/></button>
            </div>

            <form className="grid grid-cols-1 gap-4 sm:grid-cols-2" onSubmit={saveEvent}>
              <label className="grid min-w-0 gap-2 text-sm font-semibold text-scout-brown [&_input]:w-full [&_input]:min-w-0 [&_input]:rounded-xl [&_input]:border [&_input]:border-scout-border [&_input]:bg-white [&_input]:p-3 [&_input]:font-normal [&_input]:outline-none [&_input:focus]:border-scout-accent [&_select]:w-full [&_select]:min-w-0 [&_select]:rounded-xl [&_select]:border [&_select]:border-scout-border [&_select]:bg-white [&_select]:p-3 [&_select]:font-normal [&_textarea]:w-full [&_textarea]:rounded-xl [&_textarea]:border [&_textarea]:border-scout-border [&_textarea]:p-3 [&_textarea]:font-normal">
                <span>Event name *</span>
                <input required value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}/>
              </label>

              <label className="grid min-w-0 gap-2 text-sm font-semibold text-scout-brown [&_input]:w-full [&_input]:min-w-0 [&_input]:rounded-xl [&_input]:border [&_input]:border-scout-border [&_input]:bg-white [&_input]:p-3 [&_input]:font-normal [&_input]:outline-none [&_input:focus]:border-scout-accent [&_select]:w-full [&_select]:min-w-0 [&_select]:rounded-xl [&_select]:border [&_select]:border-scout-border [&_select]:bg-white [&_select]:p-3 [&_select]:font-normal [&_textarea]:w-full [&_textarea]:rounded-xl [&_textarea]:border [&_textarea]:border-scout-border [&_textarea]:p-3 [&_textarea]:font-normal">
                <span>Category</span>
                <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}>
                  <option>Sports</option>
                  <option>Scouting</option>
                  <option>Achievement</option>
                </select>
              </label>

              <label className="grid min-w-0 gap-2 text-sm font-semibold text-scout-brown [&_input]:w-full [&_input]:min-w-0 [&_input]:rounded-xl [&_input]:border [&_input]:border-scout-border [&_input]:bg-white [&_input]:p-3 [&_input]:font-normal [&_input]:outline-none [&_input:focus]:border-scout-accent [&_select]:w-full [&_select]:min-w-0 [&_select]:rounded-xl [&_select]:border [&_select]:border-scout-border [&_select]:bg-white [&_select]:p-3 [&_select]:font-normal [&_textarea]:w-full [&_textarea]:rounded-xl [&_textarea]:border [&_textarea]:border-scout-border [&_textarea]:p-3 [&_textarea]:font-normal">
                <span>Date</span>
                <input type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))}/>
              </label>

              <label className="grid min-w-0 gap-2 text-sm font-semibold text-scout-brown [&_input]:w-full [&_input]:min-w-0 [&_input]:rounded-xl [&_input]:border [&_input]:border-scout-border [&_input]:bg-white [&_input]:p-3 [&_input]:font-normal [&_input]:outline-none [&_input:focus]:border-scout-accent [&_select]:w-full [&_select]:min-w-0 [&_select]:rounded-xl [&_select]:border [&_select]:border-scout-border [&_select]:bg-white [&_select]:p-3 [&_select]:font-normal [&_textarea]:w-full [&_textarea]:rounded-xl [&_textarea]:border [&_textarea]:border-scout-border [&_textarea]:p-3 [&_textarea]:font-normal">
                <span>Location</span>
                <input value={form.location} onChange={e => setForm(f => ({ ...f, location: e.target.value }))}/>
              </label>

              <label className="grid min-w-0 gap-2 text-sm font-semibold text-scout-brown [&_input]:w-full [&_input]:min-w-0 [&_input]:rounded-xl [&_input]:border [&_input]:border-scout-border [&_input]:bg-white [&_input]:p-3 [&_input]:font-normal [&_input]:outline-none [&_input:focus]:border-scout-accent [&_select]:w-full [&_select]:min-w-0 [&_select]:rounded-xl [&_select]:border [&_select]:border-scout-border [&_select]:bg-white [&_select]:p-3 [&_select]:font-normal [&_textarea]:w-full [&_textarea]:rounded-xl [&_textarea]:border [&_textarea]:border-scout-border [&_textarea]:p-3 [&_textarea]:font-normal">
                <span>Scoring method</span>
                <select value={form.scoringMode} onChange={e => setForm(f => ({ ...f, scoringMode: e.target.value }))}>
                  <option value="manual">Manual points</option>
                  <option value="position">Automatic by position</option>
                  <option value="both">Manual + automatic</option>
                </select>
              </label>

              <label className="grid min-w-0 gap-2 text-sm font-semibold text-scout-brown [&_input]:w-full [&_input]:min-w-0 [&_input]:rounded-xl [&_input]:border [&_input]:border-scout-border [&_input]:bg-white [&_input]:p-3 [&_input]:font-normal [&_input]:outline-none [&_input:focus]:border-scout-accent [&_select]:w-full [&_select]:min-w-0 [&_select]:rounded-xl [&_select]:border [&_select]:border-scout-border [&_select]:bg-white [&_select]:p-3 [&_select]:font-normal [&_textarea]:w-full [&_textarea]:rounded-xl [&_textarea]:border [&_textarea]:border-scout-border [&_textarea]:p-3 [&_textarea]:font-normal">
                <span>Status</span>
                <select value={String(form.isActive)} onChange={e => setForm(f => ({ ...f, isActive: e.target.value === "true" }))}>
                  <option value="true">Active</option>
                  <option value="false">Inactive</option>
                </select>
              </label>

              {["first", "second", "third"].map((key, i) => (
                <label className="grid min-w-0 gap-2 text-sm font-semibold text-scout-brown [&_input]:w-full [&_input]:min-w-0 [&_input]:rounded-xl [&_input]:border [&_input]:border-scout-border [&_input]:bg-white [&_input]:p-3 [&_input]:font-normal [&_input]:outline-none [&_input:focus]:border-scout-accent [&_select]:w-full [&_select]:min-w-0 [&_select]:rounded-xl [&_select]:border [&_select]:border-scout-border [&_select]:bg-white [&_select]:p-3 [&_select]:font-normal [&_textarea]:w-full [&_textarea]:rounded-xl [&_textarea]:border [&_textarea]:border-scout-border [&_textarea]:p-3 [&_textarea]:font-normal" key={key}>
                  <span>{i + 1}{["st", "nd", "rd"][i]} place points</span>
                  <input
                    type="number"
                    value={form[key]}
                    onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                  />
                </label>
              ))}

              <label className="grid min-w-0 gap-2 text-sm font-semibold text-scout-brown [&_input]:w-full [&_input]:min-w-0 [&_input]:rounded-xl [&_input]:border [&_input]:border-scout-border [&_input]:bg-white [&_input]:p-3 [&_input]:font-normal [&_input]:outline-none [&_input:focus]:border-scout-accent [&_select]:w-full [&_select]:min-w-0 [&_select]:rounded-xl [&_select]:border [&_select]:border-scout-border [&_select]:bg-white [&_select]:p-3 [&_select]:font-normal [&_textarea]:w-full [&_textarea]:rounded-xl [&_textarea]:border [&_textarea]:border-scout-border [&_textarea]:p-3 [&_textarea]:font-normal sm:col-span-2">
                <span>Description</span>
                <textarea rows="3" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))}/>
              </label>

              <div className="col-span-full flex flex-wrap justify-end gap-3 border-t border-scout-border pt-4">
                <button type="button" className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-scout-border bg-white px-4 py-3 text-sm font-semibold text-scout-secondary transition-colors hover:bg-scout-surface disabled:opacity-50" onClick={() => setModal(false)}>Cancel</button>
                <button className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-scout-primary px-4 py-3 text-sm font-bold text-white transition-colors hover:bg-[#273426] disabled:cursor-not-allowed disabled:opacity-50"><Save size={15}/> Save event</button>
              </div>
            </form>
          </section>
        </div>
      )}
    </Shell>
  );
}
