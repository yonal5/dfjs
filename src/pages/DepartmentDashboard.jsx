import { useCallback, useEffect, useState } from "react";
import {
  ClipboardList,
  CalendarDays,
  RefreshCw,
  Users,
  School,
  Trophy,
  AlertCircle,
  ShieldCheck,
  Search,
  Inbox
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

  const keys = [
    "items",
    "clients",
    "profiles",
    "participants",
    "events",
    "scores",
    "results",
    "leaderboard"
  ];

  for (const key of keys) {
    if (Array.isArray(data?.[key])) {
      return data[key];
    }
  }

  return [];
}

function getName(item) {
  return (
    item.fullName ||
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
  const [search, setSearch] = useState("");

  const loadData = useCallback(async () => {
    if (!config) return;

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
  }, [config]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  if (!config) {
    return (
      <Shell admin>
        <div className="flex min-h-[60vh] items-center justify-center">
          <p className="font-semibold text-red-600">
            Invalid department.
          </p>
        </div>
      </Shell>
    );
  }

  return (
    <Shell admin>
      <main className="min-h-[85vh] bg-[#f5f3eb] text-[#2b2b21]">

        <div className="mx-auto w-full max-w-[1400px] px-4 py-8 sm:px-8 lg:px-12">

          {/* PAGE HEADER */}

          <header className="mb-8 flex flex-col justify-between gap-5 rounded-2xl bg-[#20291f] p-6 text-white sm:flex-row sm:items-center sm:p-8">

            <div className="flex items-center gap-4">

              <div className="hidden h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-white/10 text-[#d9a621] sm:flex">
                <ShieldCheck size={29} />
              </div>

              <div>
                <span className="text-[10px] font-bold tracking-[0.2em] text-[#d9a621]">
                  SCOUT HIKE ADMINISTRATION
                </span>

                <h1 className="mt-2 text-2xl font-bold sm:text-3xl">
                  {config.title}
                </h1>

                <p className="mt-2 text-sm text-white/60">
                  {config.description}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={loadData}
              disabled={loading}
              className="flex shrink-0 items-center justify-center gap-2 rounded-lg bg-[#d9a621] px-5 py-3 text-sm font-semibold text-[#20291f] transition hover:bg-[#e5b83e] disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={loading ? "animate-spin" : ""}
              />

              {loading ? "Loading..." : "Refresh"}
            </button>

          </header>

          {/* STATISTICS */}

          <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">

            {config.sections.map(section => {
              const Icon = section.icon;
              const items = data[section.endpoint] || [];
              const failed = errors[section.endpoint];

              return (
                <article
                  key={section.endpoint}
                  className="rounded-xl border border-[#e4e2d8] bg-white p-5 shadow-sm"
                >
                  <div className="flex items-center justify-between">

                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#edf2e8] text-[#55734a]">
                      <Icon size={23} />
                    </div>

                    <strong className="text-3xl font-bold text-[#20291f]">
                      {loading || failed ? "—" : items.length}
                    </strong>

                  </div>

                  <h3 className="mt-5 text-sm font-semibold">
                    {section.title}
                  </h3>

                  <p className="mt-1 text-xs text-gray-500">
                    {failed
                      ? "Unable to load records"
                      : "Records available in this section"}
                  </p>

                </article>
              );
            })}

          </div>

          {/* SEARCH */}

          <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

            <div>
              <h2 className="text-xl font-bold">
                Department records
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                View and search available records.
              </p>
            </div>

            <div className="flex w-full items-center gap-3 rounded-lg border border-[#deded4] bg-white px-4 py-3 sm:max-w-xs">

              <Search size={18} className="shrink-0 text-gray-400" />

              <input
                type="search"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search records..."
                className="w-full min-w-0 bg-transparent text-sm outline-none"
              />

            </div>

          </div>

          {/* RECORD SECTIONS */}

          <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-2">

            {config.sections.map(section => {
              const Icon = section.icon;
              const items = data[section.endpoint] || [];
              const error = errors[section.endpoint];

              const filtered = items.filter(item =>
                `${getName(item)} ${item.email || ""} ${item.status || ""}`
                  .toLowerCase()
                  .includes(search.toLowerCase().trim())
              );

              return (
                <section
                  key={section.endpoint}
                  className="min-w-0 overflow-hidden rounded-xl border border-[#e4e2d8] bg-white shadow-sm"
                >

                  <div className="flex items-center justify-between gap-3 border-b border-[#eeeee7] p-5">

                    <div className="flex min-w-0 items-center gap-3">

                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#edf2e8] text-[#55734a]">
                        <Icon size={19} />
                      </div>

                      <h2 className="text-sm font-bold sm:text-base">
                        {section.title}
                      </h2>

                    </div>

                    <span className="shrink-0 rounded-full bg-[#f1f2ec] px-3 py-1 text-xs font-semibold text-[#55734a]">
                      {loading || error ? "—" : filtered.length}
                    </span>

                  </div>

                  <div className="p-4">

                    {loading ? (

                      <div className="flex min-h-40 flex-col items-center justify-center gap-3 text-gray-500">
                        <RefreshCw size={23} className="animate-spin" />
                        <p className="text-sm">Loading records...</p>
                      </div>

                    ) : error ? (

                      <div className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                        <AlertCircle size={18} className="shrink-0" />
                        <p>{error}</p>
                      </div>

                    ) : filtered.length === 0 ? (

                      <div className="flex min-h-40 flex-col items-center justify-center gap-2 text-center">

                        <Inbox size={32} className="text-gray-300" />

                        <h3 className="text-sm font-semibold">
                          No records found
                        </h3>

                        <p className="text-xs text-gray-500">
                          {search
                            ? "Try a different search."
                            : "No records available yet."}
                        </p>

                      </div>

                    ) : (

                      <div className="max-h-[480px] space-y-2 overflow-y-auto">

                        {filtered.map((item, index) => (
                          <div
                            key={item._id || item.schoolId || index}
                            className="flex items-center gap-3 rounded-lg border border-[#eeeee7] p-3 transition hover:bg-[#f7f8f3]"
                          >

                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#edf2e8] text-sm font-bold text-[#55734a]">
                              {String(index + 1).padStart(2, "0")}
                            </div>

                            <div className="min-w-0 flex-1">

                              <h3 className="break-words text-sm font-semibold">
                                {getName(item)}
                              </h3>

                              <p className="break-words text-xs text-gray-500">
                                {item.email ||
                                  item.district ||
                                  item.category ||
                                  "Scout Hike record"}
                              </p>

                            </div>

                            {(item.status || item.reviewStatus) && (
                              <span className="rounded-full bg-[#edf2e8] px-2 py-1 text-[10px] font-semibold text-[#55734a]">
                                {item.status || item.reviewStatus}
                              </span>
                            )}

                            {item.points != null && (
                              <span className="shrink-0 text-sm font-bold text-[#55734a]">
                                {item.points} pts
                              </span>
                            )}

                          </div>
                        ))}

                      </div>

                    )}

                  </div>

                </section>
              );
            })}

          </div>

        </div>

      </main>
    </Shell>
  );
}
