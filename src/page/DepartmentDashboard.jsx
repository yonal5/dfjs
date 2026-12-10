import { useEffect, useState } from "react";
import {
  ClipboardList,
  CalendarDays,
  MapPinCheck,
  RefreshCw,
  Users,
  School,
  Trophy,
  AlertCircle
} from "lucide-react";

import api from "../api";
import Shell from "../components/Shell";

const settings = {
  registration: {
    title: "Registration Centre",
    description: "Manage school and Scout Hike registrations.",
    sections: [
      {
        title: "Registered Schools",
        endpoint: "/admin/clients",
        icon: School
      },
      {
        title: "Registered Participants",
        endpoint: "/admin/participants",
        icon: Users
      }
    ]
  },

  event: {
    title: "Event Organiser",
    description: "Manage Scout Hike events and participants.",
    sections: [
      {
        title: "Events",
        endpoint: "/admin/events",
        icon: CalendarDays
      },
      {
        title: "Participants",
        endpoint: "/admin/participants",
        icon: Users
      },
      {
        title: "Leaderboard",
        endpoint: "/admin/leaderboard",
        icon: Trophy
      }
    ]
  },

  checkpoint: {
    title: "Checkpoint Assessments",
    description: "Manage checkpoint scores and assessment records.",
    sections: [
      {
        title: "Assigned Scout Records",
        endpoint: "/admin/scores",
        icon: ClipboardList
      },
      {
        title: "Leaderboard",
        endpoint: "/admin/leaderboard",
        icon: Trophy
      }
    ]
  }
};

function getItems(data) {
  if (Array.isArray(data)) return data;

  if (Array.isArray(data?.items)) return data.items;
  if (Array.isArray(data?.clients)) return data.clients;
  if (Array.isArray(data?.participants)) return data.participants;
  if (Array.isArray(data?.events)) return data.events;
  if (Array.isArray(data?.scores)) return data.scores;
  if (Array.isArray(data?.results)) return data.results;

  return [];
}

function getName(item) {
  return (
    item.name ||
    item.schoolName ||
    item.title ||
    item.participantName ||
    item.scoutName ||
    item.email ||
    item._id ||
    "Unnamed record"
  );
}

export default function DepartmentDashboard({ adminType }) {
  const config = settings[adminType];

  const [data, setData] = useState({});
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);

    const results = {};
    const failures = {};

    await Promise.all(
      config.sections.map(async section => {
        try {
          const response = await api.get(section.endpoint);
          results[section.endpoint] = getItems(response.data);
        } catch (error) {
          failures[section.endpoint] =
            error.response?.data?.message ||
            "Could not load this section.";
        }
      })
    );

    setData(results);
    setErrors(failures);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, [adminType]);

  if (!config) {
    return <div>Invalid department.</div>;
  }

  return (
    <Shell admin>
      <main className="admin-content" style={{ minHeight: "75vh" }}>
        <div style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 16,
          flexWrap: "wrap",
          marginBottom: 28
        }}>
          <div>
            <span className="eyebrow dark">
              SCOUT HIKE ADMINISTRATION
            </span>

            <h1 style={{ margin: "8px 0" }}>
              {config.title}
            </h1>

            <p>{config.description}</p>
          </div>

          <button
            className="button button-green"
            onClick={loadData}
            disabled={loading}
          >
            <RefreshCw size={16} />
            {loading ? "Loading..." : "Refresh"}
          </button>
        </div>

        <div className="admin-stat-grid">
          {config.sections.map(section => {
            const Icon = section.icon;
            const items = data[section.endpoint] || [];

            return (
              <article className="admin-card" key={section.endpoint}>
                <div style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center"
                }}>
                  <Icon size={24} />
                  <strong style={{ fontSize: 28 }}>
                    {loading ? "—" : items.length}
                  </strong>
                </div>

                <h3>{section.title}</h3>
                <p>Records available in this section</p>
              </article>
            );
          })}
        </div>

        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
          gap: 20,
          marginTop: 25
        }}>
          {config.sections.map(section => {
            const items = data[section.endpoint] || [];
            const error = errors[section.endpoint];

            return (
              <section
                className="admin-card"
                key={section.endpoint}
              >
                <h2>{section.title}</h2>

                {loading ? (
                  <p>Loading records...</p>
                ) : error ? (
                  <p className="error">
                    <AlertCircle size={15} />
                    {" "}{error}
                  </p>
                ) : items.length === 0 ? (
                  <p>No records available yet.</p>
                ) : (
                  <div style={{
                    display: "grid",
                    gap: 10,
                    marginTop: 15 
                  }}>
                    {items.map((item, index) => (
                      <div
                        key={item._id || index}
                        style={{
                          padding: 12,
                          borderRadius: 10,
                          background: "rgba(0,0,0,0.035)",
                          display: "flex",
                          justifyContent: "space-between",
                          gap: 10
                        }}
                      >
                        <strong>{getName(item)}</strong>

                        <span style={{
                          fontSize: 12,
                          opacity: 0.7
                        }}>
                          {item.status || item.email || ""}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      </main>
    </Shell>
  );
}