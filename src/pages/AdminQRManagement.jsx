
import { useCallback, useEffect, useState } from "react";

import {
  QrCode,
  School,
  Search,
  Printer,
  RefreshCw,
  ShieldCheck,
  Ban,
  Plus,
  X,
  CheckCircle2,
  Clock,
  AlertTriangle
} from "lucide-react";

import api from "../api";
import Shell from "../components/Shell";
import SchoolQRCode from "../components/SchoolQRCode";

const cardClass =
  "rounded-2xl border border-scout-border bg-white p-5 shadow-sm";

export default function AdminQRManagement() {
  const [schools, setSchools] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [selectedId, setSelectedId] = useState(null);

  const selectedSchool = schools.find(
    school => school._id === selectedId
  );

  const load = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const { data } = await api.get("/qr/passes");

      setSchools(data.schools || []);

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load school QR passes."
      );

    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const issue = async school => {
    if (busy) return;

    setBusy(school._id);
    setError("");
    setNotice("");

    try {
      const { data } = await api.post(
        `/qr/passes/${school._id}/issue`
      );

      setNotice(
        data.message || "QR pass issued."
      );

      await load();

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to issue QR pass."
      );

    } finally {
      setBusy("");
    }
  };

  const issueAll = async () => {
    if (busy) return;

    if (!window.confirm(
      "Generate QR passes for all eligible schools?"
    )) return;

    setBusy("all");
    setError("");
    setNotice("");

    try {
      const { data } = await api.post(
        "/qr/passes/issue-all"
      );

      setNotice(
        `${data.issued} passes issued. ${data.skipped} schools skipped.`
      );

      await load();

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Bulk generation failed. Refresh before retrying."
      );

    } finally {
      setBusy("");
    }
  };

  const revoke = async school => {
    if (busy) return;

    if (!window.confirm(
      `Revoke the QR pass for ${school.schoolName}? The existing printed pass will no longer be valid.`
    )) return;

    setBusy(school._id);
    setError("");
    setNotice("");

    try {
      await api.delete(
        `/qr/passes/${school._id}`
      );

      setSelectedId(null);
      setNotice("QR pass revoked.");

      await load();

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to revoke QR pass."
      );

    } finally {
      setBusy("");
    }
  };

  const printAll = () => {
    const activeSchools = schools.filter(
      school => school.pass?.isActive
    );

    if (!activeSchools.length) {
      window.alert("No active passes available.");
      return;
    }

    window.print();
  };

  const activeCount = schools.filter(
    school => school.pass?.isActive
  ).length;

  const eligibleCount = schools.filter(
    school => school.eligible
  ).length;

  const revokedCount = schools.filter(
    school => school.pass && !school.pass.isActive
  ).length;

  const filteredSchools = schools.filter(school => {
    const query = search.trim().toLowerCase();

    const matchesSearch = [
      school.schoolName,
      school.district,
      school.scoutGroup
    ].some(value =>
      String(value || "").toLowerCase().includes(query)
    );

    const matchesFilter =
      filter === "all" ||
      (filter === "issued" && school.pass?.isActive) ||
      (filter === "not-issued" && !school.pass) ||
      (filter === "revoked" &&
        school.pass && !school.pass.isActive) ||
      (filter === "eligible" && school.eligible);

    return matchesSearch && matchesFilter;
  });

  return (
    <>

      <div className="print:hidden">

        <Shell admin>

          <main className="mx-auto w-full max-w-7xl space-y-6 px-4 py-7 sm:px-6 lg:px-8">

            {/* HEADER */}

            <section className="rounded-3xl bg-scout-primary p-6 text-white sm:p-9">

              <div className="flex flex-wrap items-center justify-between gap-6">

                <div>

                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-scout-accent">
                    <ShieldCheck size={16} />
                    Administration centre
                  </div>

                  <h1 className="mt-4 text-3xl font-bold sm:text-4xl">
                    QR Pass Management
                  </h1>

                  <p className="mt-3 max-w-xl text-sm leading-6 text-white/60">
                    Generate and print official school hike passes
                    for distribution at the registration centre.
                  </p>

                </div>

                <div className="grid h-20 w-20 place-items-center rounded-2xl bg-white/10 text-scout-accent">
                  <QrCode size={42} />
                </div>

              </div>

            </section>

            {/* STATISTICS */}

            <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">

              {[
                {
                  label: "Registered schools",
                  value: schools.length,
                  icon: School
                },
                {
                  label: "Eligible schools",
                  value: eligibleCount,
                  icon: ShieldCheck
                },
                {
                  label: "Active QR passes",
                  value: activeCount,
                  icon: QrCode
                },
                {
                  label: "Revoked passes",
                  value: revokedCount,
                  icon: Ban
                }
              ].map(item => (
                <article
                  key={item.label}
                  className={cardClass}
                >

                  <item.icon
                    size={23}
                    className="text-scout-brown"
                  />

                  <p className="mt-4 text-3xl font-bold text-scout-primary">
                    {item.value}
                  </p>

                  <p className="mt-2 text-xs font-medium text-scout-muted">
                    {item.label}
                  </p>

                </article>
              ))}

            </section>

            {/* ACTIONS */}

            <section className={cardClass}>

              <div className="flex flex-wrap items-center justify-between gap-4">

                <div>
                  <h2 className="text-lg font-bold">
                    Pass management
                  </h2>

                  <p className="mt-1 text-sm text-scout-muted">
                    Issue passes only for eligible schools.
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">

                  <button
                    type="button"
                    onClick={load}
                    disabled={loading || Boolean(busy)}
                    className="flex cursor-pointer items-center gap-2 rounded-xl border border-scout-border px-4 py-3 text-sm font-semibold disabled:opacity-50"
                  >
                    <RefreshCw
                      size={16}
                      className={loading ? "animate-spin" : ""}
                    />
                    Refresh
                  </button>

                  <button
                    type="button"
                    onClick={printAll}
                    disabled={loading || Boolean(busy) || !activeCount}
                    className="flex cursor-pointer items-center gap-2 rounded-xl border border-scout-border px-4 py-3 text-sm font-semibold hover:bg-scout-surface disabled:opacity-50"
                  >
                    <Printer size={16} />
                    Print all
                  </button>

                  <button
                    type="button"
                    onClick={issueAll}
                    disabled={loading || Boolean(busy)}
                    className="flex cursor-pointer items-center gap-2 rounded-xl bg-scout-primary px-4 py-3 text-sm font-bold text-white disabled:opacity-50"
                  >

                    {busy === "all" ? (
                      <RefreshCw size={16} className="animate-spin" />
                    ) : (
                      <Plus size={16} />
                    )}

                    Generate all passes

                  </button>

                </div>

              </div>

              <div className="mt-5 grid gap-3 sm:grid-cols-[1fr_220px]">

                <div className="flex items-center gap-3 rounded-xl border border-scout-border px-4 py-3">

                  <Search size={18} className="text-scout-muted" />

                  <input
                    value={search}
                    onChange={event => setSearch(event.target.value)}
                    placeholder="Search schools..."
                    className="w-full min-w-0 bg-transparent text-sm outline-none"
                  />

                </div>

                <select
                  value={filter}
                  onChange={event => setFilter(event.target.value)}
                  className="rounded-xl border border-scout-border bg-white px-4 py-3 text-sm outline-none"
                >
                  <option value="all">All schools</option>
                  <option value="eligible">Eligible schools</option>
                  <option value="issued">Active passes</option>
                  <option value="not-issued">Not issued</option>
                  <option value="revoked">Revoked passes</option>
                </select>

              </div>

            </section>

            {/* MESSAGES */}

            {error && (
              <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                <AlertTriangle size={19} className="shrink-0" />
                {error}
              </div>
            )}

            {notice && (
              <div className="flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800">
                <CheckCircle2 size={19} className="shrink-0" />
                {notice}
              </div>
            )}

            {/* SCHOOL LIST */}

            {loading ? (

              <div className="flex min-h-48 items-center justify-center gap-3 text-scout-muted">
                <RefreshCw size={22} className="animate-spin" />
                Loading schools...
              </div>

            ) : filteredSchools.length === 0 ? (

              <div className={`${cardClass} py-14 text-center`}>

                <School
                  size={40}
                  className="mx-auto text-scout-muted"
                />

                <h3 className="mt-4 font-bold">
                  No schools found
                </h3>

                <p className="mt-2 text-sm text-scout-muted">
                  Try changing your search or filter.
                </p>

              </div>

            ) : (

              <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">

                {filteredSchools.map(school => {

                  const active = school.pass?.isActive;
                  const revoked = school.pass && !active;

                  return (
                    <article
                      key={school._id}
                      className={`${cardClass} flex min-w-0 flex-col`}
                    >

                      <div className="flex items-start gap-3">

                        <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-scout-surface text-scout-brown">
                          <School size={23} />
                        </div>

                        <div className="min-w-0 flex-1">

                          <h3 className="break-words font-bold text-scout-primary">
                            {school.schoolName}
                          </h3>

                          <p className="mt-1 text-xs text-scout-muted">
                            {school.district || "District not provided"}
                          </p>

                        </div>

                      </div>

                      <div className="mt-5 flex flex-wrap gap-2">

                        <span className={`rounded-full px-3 py-1 text-xs font-bold ${
                          active
                            ? "bg-green-100 text-green-800"
                            : revoked
                              ? "bg-red-100 text-red-800"
                              : "bg-amber-100 text-amber-800"
                        }`}>

                          {active
                            ? "Pass issued"
                            : revoked
                              ? "Revoked"
                              : "Not issued"}

                        </span>

                        <span className="rounded-full bg-scout-surface px-3 py-1 text-xs font-semibold text-scout-brown">
                          {school.approvedCount}/8 approved
                        </span>

                      </div>

                      <div className="my-5 grid grid-cols-2 gap-3">

                        <div className="rounded-xl bg-scout-surface p-3">

                          <p className="text-xs text-scout-muted">
                            Registered scouts
                          </p>

                          <p className="mt-1 text-xl font-bold">
                            {school.participantCount}
                          </p>

                        </div>

                        <div className="rounded-xl bg-scout-surface p-3">

                          <p className="text-xs text-scout-muted">
                            Eligibility
                          </p>

                          <p className={`mt-2 text-sm font-bold ${
                            school.eligible
                              ? "text-green-700"
                              : "text-amber-700"
                          }`}>
                            {school.eligible ? "Eligible" : "Pending"}
                          </p>

                        </div>

                      </div>

                      {active && !school.eligible && (
                        <p className="mb-4 rounded-lg bg-amber-50 p-3 text-xs text-amber-800">
                          School eligibility has changed. Review this pass before distribution.
                        </p>
                      )}

                      <div className="mt-auto border-t border-scout-border pt-4">

                        {active ? (

                          <div className="grid grid-cols-[1fr_auto] gap-2">

                            <button
                              type="button"
                              onClick={() => setSelectedId(school._id)}
                              disabled={Boolean(busy)}
                              className="flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-scout-primary px-4 py-3 text-sm font-bold text-white disabled:opacity-50"
                            >
                              <QrCode size={17} />
                              View / Print QR
                            </button>

                            <button
                              type="button"
                              onClick={() => revoke(school)}
                              disabled={Boolean(busy)}
                              title="Revoke QR pass"
                              className="grid cursor-pointer place-items-center rounded-xl bg-red-50 px-4 text-red-700 hover:bg-red-100 disabled:opacity-50"
                            >
                              <Ban size={18} />
                            </button>

                          </div>

                        ) : (

                          <button
                            type="button"
                            disabled={!school.eligible || Boolean(busy)}
                            onClick={() => issue(school)}
                            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-scout-primary px-4 py-3 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-40"
                          >

                            {busy === school._id ? (
                              <RefreshCw size={17} className="animate-spin" />
                            ) : school.eligible ? (
                              <QrCode size={17} />
                            ) : (
                              <Clock size={17} />
                            )}

                            {!school.eligible
                              ? "Awaiting approval"
                              : revoked
                                ? "Reissue QR pass"
                                : "Generate QR pass"}

                          </button>

                        )}

                      </div>

                    </article>
                  );
                })}

              </section>

            )}

          </main>

        </Shell>

        {/* QR PREVIEW MODAL */}

        {selectedSchool?.pass?.isActive && (

          <div
            className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/60 p-4 backdrop-blur-sm"
            onClick={() => setSelectedId(null)}
          >

            <section
              role="dialog"
              aria-modal="true"
              aria-label="School QR pass"
              onClick={event => event.stopPropagation()}
              className="my-auto max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-5 shadow-2xl sm:p-7"
            >

              <div className="mb-5 flex items-center justify-between gap-3">

                <h2 className="text-lg font-bold">
                  School QR pass
                </h2>

                <button
                  type="button"
                  onClick={() => setSelectedId(null)}
                  aria-label="Close"
                  className="grid h-10 w-10 cursor-pointer place-items-center rounded-xl bg-scout-surface hover:bg-gray-200"
                >
                  <X size={20} />
                </button>

              </div>

              <SchoolQRCode school={selectedSchool} />

            </section>

          </div>

        )}

      </div>

      {/* PRINT ALL PASSES */}

      <div className="hidden print:block">

        {schools
          .filter(school => school.pass?.isActive)
          .map(school => (

            <div
              key={school._id}
              className="break-inside-avoid break-after-page p-8 [&_button]:hidden"
            >

              <SchoolQRCode school={school} />

            </div>

          ))}

      </div>

    </>
  );
}
