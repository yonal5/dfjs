
import { useEffect, useState } from "react";
import { ShieldCheck, Users, FileText, CheckCircle2, Compass } from "lucide-react";
import api from "../api";
import Shell from "../components/Shell";

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalProfiles: 0,
    submitted: 0,
    pending: 0
  });

  const [profiles, setProfiles] = useState([]);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");

  const load = async () => {
    try {
      const [dashboard, clients] = await Promise.all([
        api.get("/admin/dashboard"),
        api.get("/admin/clients")
      ]);

      setStats(dashboard.data.stats);
      setProfiles(clients.data.profiles);
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Could not load admin data.");
    }
  };

  useEffect(() => {
    load();
  }, []);

  const updateStatus = async (id, status) => {
    try {
      await api.patch(`/admin/clients/${id}`, { status });
      await load();
    } catch {
      setError("Could not update registration.");
    }
  };

  const deleteSchool = async id => {
    if (!window.confirm("Delete this school registration?")) return;

    try {
      await api.delete(`/admin/clients/${id}`);
      await load();
    } catch {
      setError("Could not delete school.");
    }
  };

  const filtered = profiles.filter(p =>
    [
      p.schoolName,
      p.user?.email,
      p.district,
      p.guardianName
    ].join(" ").toLowerCase().includes(search.toLowerCase())
  );

  const cards = [
    ["Registered schools", stats.totalUsers, Users],
    ["School registrations", stats.totalProfiles, FileText],
    ["Submitted", stats.submitted, CheckCircle2],
    ["Awaiting review", stats.pending, Compass]
  ];

  return (
    <Shell admin>
      <main className="admin-main">

        <div className="admin-welcome">
          <div>
            <span className="eyebrow dark">CONTROL ROOM / OVERVIEW</span>
            <h1>Good day,<br /><em>administrator.</em></h1>
            <p>Your Scout Hike Programme at a glance.</p>
          </div>

          <div className="admin-orbit">
            <ShieldCheck size={38} />
            <span>ADMIN<br />ACCESS</span>
          </div>
        </div>

        {error && <div className="error">{error}</div>}

        <div className="stats-grid">
          {cards.map(([label, value, Icon]) => (
            <div className="stat-card" key={label}>
              <span><Icon size={18} />{label}</span>
              <strong>{value}</strong>
              <small>LIVE DATABASE COUNT</small>
            </div>
          ))}
        </div>

        <section className="admin-panel">
          <div className="panel-head">
            <div>
              <span className="eyebrow dark">REGISTRATION MANAGEMENT</span>
              <h2>School registrations</h2>
            </div>

            <input
              className="search-input"
              placeholder="Search schools..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>School</th>
                  <th>Participants</th>
                  <th>Guardian</th>
                  <th>Contact</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filtered.map(p => (
                  <tr key={p._id}>
                    <td>
                      <strong>{p.schoolName || "Unnamed school"}</strong>
                      <small>{p.user?.email}</small>
                      <small>{p.district}</small>
                    </td>

                    <td>
                      {p.participantCount ?? 0}
                      <small>{p.leaderCount ?? 0} scout leaders</small>
                    </td>

                    <td>
                      {p.guardianName || "—"}
                      <small>{p.guardianPhone || "—"}</small>
                    </td>

                    <td>
                      {p.contactPersonName || "—"}
                      <small>{p.contactPersonPhone || "—"}</small>
                    </td>

                    <td>
                      <select
                        className="status-select"
                        value={p.status || "Draft"}
                        onChange={e => updateStatus(p._id, e.target.value)}
                      >
                        <option>Draft</option>
                        <option>Submitted</option>
                        <option>Approved</option>
                        <option>Needs changes</option>
                      </select>
                    </td>

                    <td>
                      <button
                        className="delete-btn"
                        onClick={() => deleteSchool(p._id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}

                {filtered.length === 0 && (
                  <tr>
                    <td colSpan="6" className="empty">
                      No school registrations found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

      </main>
    </Shell>
  );
}
