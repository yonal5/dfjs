import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ShieldCheck, School, Users, Search, RefreshCw, Plus,
  Pencil, Trash2, Power, X, Check
} from "lucide-react";
import api from "../api";
import Shell from "../components/Shell";

const blankSchool = {
  schoolName: "", email: "", password: "", schoolAddress: "",
  district: "", schoolPhone: "", scoutGroup: "",
  participantCount: 0, leaderCount: 0, otherAdultCount: 0,
  guardianName: "", guardianPhone: "", guardianEmail: "",
  guardianRole: "", contactPersonName: "", contactPersonPhone: "",
  contactPersonPosition: "", notes: "", status: "Draft"
};

const blankParticipant = {
  school: "", fullName: "", scoutRank: "", age: "", gender: "",
  mobileNumber: "", guardianName: "", guardianPhone: "",
  notes: "", reviewStatus: "Pending",
  eligibilityStatus: "Pending review"
};

function Field({ label, children, wide = false }) {
  return (
    <label className={wide ? "admin-field wide" : "admin-field"}>
      <span>{label}</span>
      {children}
    </label>
  );
}

function Input({ label, value, onChange, type = "text", ...props }) {
  return (
    <Field label={label}>
      <input
        type={type}
        value={value ?? ""}
        onChange={e => onChange(e.target.value)}
        {...props}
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

export default function RegistrationDashboard() {
  const [section, setSection] = useState("schools");
  const [schools, setSchools] = useState([]);
  const [participants, setParticipants] = useState([]);
  const [search, setSearch] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [modal, setModal] = useState("");
  const [editing, setEditing] = useState(null);

  const [schoolForm, setSchoolForm] = useState(blankSchool);
  const [participantForm, setParticipantForm] = useState(blankParticipant);

  const load = useCallback(async () => {
    setBusy(true);
    setError("");

    try {
      const [schoolResponse, participantResponse] = await Promise.all([
        api.get("/admin/clients"),
        api.get("/admin/participants")
      ]);

      setSchools(schoolResponse.data.profiles || []);
      setParticipants(participantResponse.data.participants || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Could not load registration data. Check your admin access and backend."
      );
    } finally {
      setBusy(false);
    }
  }, []);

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

  const filteredSchools = useMemo(() => {
    const term = search.toLowerCase();

    return schools.filter(school =>
      [
        school.schoolName,
        school.user?.email,
        school.district,
        school.guardianName
      ].join(" ").toLowerCase().includes(term)
    );
  }, [schools, search]);

  const filteredParticipants = useMemo(() => {
    const term = search.toLowerCase();

    return participants.filter(participant =>
      [
        participant.fullName,
        participant.school?.schoolName,
        participant.scoutRank,
        participant.guardianName
      ].join(" ").toLowerCase().includes(term)
    );
  }, [participants, search]);

  const openSchool = school => {
    setEditing(school?._id || null);

    setSchoolForm(
      school
        ? {
            ...blankSchool,
            ...school,
            email: school.user?.email || "",
            password: ""
          }
        : { ...blankSchool }
    );

    setModal("school");
  };

  const saveSchool = async e => {
    e.preventDefault();

    try {
      if (editing) {
        await api.patch(`/admin/clients/${editing}`, schoolForm);
        message("School details updated successfully.");
      } else {
        await api.post("/admin/clients", schoolForm);
        message("School account created successfully.");
      }

      setModal("");
      await load();
    } catch (err) {
      fail(err);
    }
  };

  const openParticipant = participant => {
    setEditing(participant?._id || null);

    setParticipantForm(
      participant
        ? {
            ...blankParticipant,
            ...participant,
            school: participant.school?._id || participant.school || ""
          }
        : { ...blankParticipant }
    );

    setModal("participant");
  };

  const saveParticipant = async e => {
    e.preventDefault();

    try {
      if (editing) {
        await api.patch(`/admin/participants/${editing}`, participantForm);
      } else {
        await api.post("/admin/participants", participantForm);
      }

      setModal("");
      message("Participant saved successfully.");
      await load();
    } catch (err) {
      fail(err);
    }
  };

  const remove = async (url, label) => {
    if (!window.confirm(`Delete ${label}? This action cannot be undone.`)) return;

    try {
      await api.delete(url);
      message(`${label} deleted successfully.`);
      await load();
    } catch (err) {
      fail(err);
    }
  };

  const schoolOptions = schools.map(school => [
    school._id,
    school.schoolName || "Unnamed school"
  ]);

  return (
    <Shell admin>
      <main className="admin-layout">
        <aside className="admin-sidebar">
          <div className="admin-side-brand">
            <ShieldCheck size={23} />
            <span>
              SCOUT HIKE
              <small>REGISTRATION CENTRE</small>
            </span>
          </div>

          <div className="admin-side-label">REGISTRATION</div>

          <button
            className={`admin-nav-item ${section === "schools" ? "active" : ""}`}
            onClick={() => {
              setSection("schools");
              setSearch("");
              setNotice("");
            }}
          >
            <School size={17} />
            <span>Schools</span>
            {section === "schools" && <span className="nav-current" />}
          </button>

          <button
            className={`admin-nav-item ${section === "participants" ? "active" : ""}`}
            onClick={() => {
              setSection("participants");
              setSearch("");
              setNotice("");
            }}
          >
            <Users size={17} />
            <span>Participants</span>
            {section === "participants" && <span className="nav-current" />}
          </button>

          <div className="admin-side-foot">
            <span className="admin-online-dot" />
            REGISTRATION MANAGEMENT
          </div>
        </aside>

        <section className="admin-content">
          <header className="admin-content-head">
            <div>
              <span className="eyebrow dark">
                ST. SERVATIUS' COLLEGE / REGISTRATION
              </span>
              <h1>{section === "schools" ? "Schools" : "Participants"}</h1>
            </div>

            <div className="admin-head-actions">
              <span className="admin-secure">
                <ShieldCheck size={15} /> REGISTRATION ACCESS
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

          {section === "schools" && (
            <section className="admin-card">
              <div className="admin-card-head">
                <div>
                  <span className="eyebrow dark">SCHOOL DIRECTORY</span>
                  <h2>School accounts & registrations</h2>
                </div>

                <button className="admin-primary" onClick={() => openSchool()}>
                  <Plus size={16} /> Add school
                </button>
              </div>

              <div className="admin-toolbar">
                <div className="admin-search">
                  <Search size={16} />
                  <input
                    placeholder="Search school, email, district..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                  />
                </div>
                <span>{filteredSchools.length} schools</span>
              </div>

              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>School</th>
                      <th>District</th>
                      <th>Scouts</th>
                      <th>Account</th>
                      <th>Registration</th>
                      <th>Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredSchools.map(school => (
                      <tr key={school._id}>
                        <td>
                          <b>{school.schoolName || "Unnamed school"}</b>
                          <small>{school.user?.email}</small>
                        </td>

                        <td>{school.district || "—"}</td>

                        <td>
                          {school.participantCount || 0}
                          <small>{school.leaderCount || 0} leaders</small>
                        </td>

                        <td>
                          <span
                            className={`admin-pill ${
                              school.user?.isActive === false ? "off" : "on"
                            }`}
                          >
                            {school.user?.isActive === false ? "Disabled" : "Active"}
                          </span>
                        </td>

                        <td>
                          <select
                            value={school.status || "Draft"}
                            onChange={async e => {
                              try {
                                await api.patch(`/admin/clients/${school._id}`, {
                                  status: e.target.value
                                });
                                message("Registration status updated.");
                                await load();
                              } catch (err) {
                                fail(err);
                              }
                            }}
                          >
                            <option>Draft</option>
                            <option>Submitted</option>
                            <option>Approved</option>
                            <option>Needs changes</option>
                          </select>
                        </td>

                        <td className="admin-actions">
                          <button
                            title="Edit school"
                            onClick={() => openSchool(school)}
                          >
                            <Pencil size={15} />
                          </button>

                          <button
                            title="Enable or disable account"
                            onClick={async () => {
                              try {
                                if (!school.user?._id) {
                                  throw new Error("This school has no linked user account.");
                                }

                                await api.patch(
                                  `/admin/users/${school.user._id}/active`
                                );

                                message("Account status changed.");
                                await load();
                              } catch (err) {
                                fail(err);
                              }
                            }}
                          >
                            <Power size={15} />
                          </button>

                          <button
                            className="danger"
                            title="Delete school"
                            onClick={() =>
                              remove(
                                `/admin/clients/${school._id}`,
                                school.schoolName || "school"
                              )
                            }
                          >
                            <Trash2 size={15} />
                          </button>
                        </td>
                      </tr>
                    ))}

                    {!filteredSchools.length && (
                      <tr>
                        <td colSpan="6" className="admin-empty">
                          No schools found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {section === "participants" && (
            <section className="admin-card">
              <div className="admin-card-head">
                <div>
                  <span className="eyebrow dark">SCOUT DIRECTORY</span>
                  <h2>Participants</h2>
                </div>

                <button
                  className="admin-primary"
                  onClick={() => openParticipant()}
                >
                  <Plus size={16} /> Add participant
                </button>
              </div>

              <div className="admin-toolbar">
                <div className="admin-search">
                  <Search size={16} />
                  <input
                    placeholder="Search participant or school..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                  />
                </div>
                <span>{filteredParticipants.length} participants</span>
              </div>

              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Participant</th>
                      <th>School</th>
                      <th>Rank</th>
                      <th>Age</th>
                      <th>Mobile</th>
                      <th>Review</th>
                      <th>Guardian</th>
                      <th>Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredParticipants.map(participant => (
                      <tr key={participant._id}>
                        <td>
                          <b>{participant.fullName}</b>
                          <small>{participant.gender || ""}</small>
                        </td>

                        <td>{participant.school?.schoolName || "—"}</td>
                        <td>{participant.scoutRank || "—"}</td>
                        <td>{participant.age || "—"}</td>
                        <td>{participant.mobileNumber || "—"}</td>

                        <td>
                          <select
                            value={participant.reviewStatus || "Pending"}
                            onChange={async e => {
                              const reviewStatus = e.target.value;

                              try {
                                await api.patch(
                                  `/admin/participants/${participant._id}`,
                                  {
                                    reviewStatus,
                                    eligibilityStatus:
                                      reviewStatus === "Approved"
                                        ? "Eligible"
                                        : participant.gender === "Female"
                                          ? "Needs admin review"
                                          : "Pending review"
                                  }
                                );

                                message("Participant review updated.");
                                await load();
                              } catch (err) {
                                fail(err);
                              }
                            }}
                          >
                            <option>Pending</option>
                            <option>Approved</option>
                            <option>Rejected</option>
                          </select>

                          {participant.gender === "Female" && (
                            <small>Eligibility flagged</small>
                          )}
                        </td>

                        <td>
                          {participant.guardianName || "—"}
                          <small>{participant.guardianPhone}</small>
                        </td>

                        <td className="admin-actions">
                          <button onClick={() => openParticipant(participant)}>
                            <Pencil size={15} />
                          </button>

                          <button
                            className="danger"
                            onClick={() =>
                              remove(
                                `/admin/participants/${participant._id}`,
                                participant.fullName || "participant"
                              )
                            }
                          >
                            <Trash2 size={15} />
                          </button>
                        </td>
                      </tr>
                    ))}

                    {!filteredParticipants.length && (
                      <tr>
                        <td colSpan="8" className="admin-empty">
                          No participants found.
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
              <RefreshCw size={15} /> Updating registration data…
            </div>
          )}
        </section>
      </main>

      {modal === "school" && (
        <Modal
          title={editing ? "Edit school" : "Create school account"}
          onClose={() => setModal("")}
        >
          <form className="admin-form-grid" onSubmit={saveSchool}>
            <Input
              label="School name *"
              required
              value={schoolForm.schoolName}
              onChange={v => setSchoolForm(f => ({ ...f, schoolName: v }))}
            />

            <Input
              label={editing ? "Account email" : "Login email *"}
              type="email"
              required={!editing}
              value={schoolForm.email}
              onChange={v => setSchoolForm(f => ({ ...f, email: v }))}
            />

            <Input
              label={
                editing
                  ? "New password (leave blank to keep current)"
                  : "Temporary password * (8+ characters)"
              }
              type="password"
              required={!editing}
              value={schoolForm.password}
              onChange={v => setSchoolForm(f => ({ ...f, password: v }))}
            />

            <Input
              label="School telephone"
              value={schoolForm.schoolPhone}
              onChange={v => setSchoolForm(f => ({ ...f, schoolPhone: v }))}
            />

            <Input
              label="District"
              value={schoolForm.district}
              onChange={v => setSchoolForm(f => ({ ...f, district: v }))}
            />

            <Input
              label="Scout group"
              value={schoolForm.scoutGroup}
              onChange={v => setSchoolForm(f => ({ ...f, scoutGroup: v }))}
            />

            <Input
              label="Participants"
              type="number"
              value={schoolForm.participantCount}
              onChange={v => setSchoolForm(f => ({ ...f, participantCount: v }))}
            />

            <Input
              label="Scout leaders"
              type="number"
              value={schoolForm.leaderCount}
              onChange={v => setSchoolForm(f => ({ ...f, leaderCount: v }))}
            />

            <Input
              label="Other adults"
              type="number"
              value={schoolForm.otherAdultCount}
              onChange={v => setSchoolForm(f => ({ ...f, otherAdultCount: v }))}
            />

            <Input
              label="Guardian name"
              value={schoolForm.guardianName}
              onChange={v => setSchoolForm(f => ({ ...f, guardianName: v }))}
            />

            <Input
              label="Guardian phone"
              value={schoolForm.guardianPhone}
              onChange={v => setSchoolForm(f => ({ ...f, guardianPhone: v }))}
            />

            <Input
              label="Guardian email"
              type="email"
              value={schoolForm.guardianEmail}
              onChange={v => setSchoolForm(f => ({ ...f, guardianEmail: v }))}
            />

            <Input
              label="Contact person"
              value={schoolForm.contactPersonName}
              onChange={v => setSchoolForm(f => ({ ...f, contactPersonName: v }))}
            />

            <Input
              label="Contact phone"
              value={schoolForm.contactPersonPhone}
              onChange={v => setSchoolForm(f => ({ ...f, contactPersonPhone: v }))}
            />

            <Input
              label="Contact position"
              value={schoolForm.contactPersonPosition}
              onChange={v =>
                setSchoolForm(f => ({ ...f, contactPersonPosition: v }))
              }
            />

            <SelectField
              label="Registration status"
              value={schoolForm.status}
              onChange={v => setSchoolForm(f => ({ ...f, status: v }))}
              options={["Draft", "Submitted", "Approved", "Needs changes"].map(
                value => [value, value]
              )}
            />

            <TextArea
              label="School address"
              value={schoolForm.schoolAddress}
              onChange={v => setSchoolForm(f => ({ ...f, schoolAddress: v }))}
            />

            <TextArea
              label="Additional notes"
              value={schoolForm.notes}
              onChange={v => setSchoolForm(f => ({ ...f, notes: v }))}
            />

            {editing && (
              <p className="admin-form-note">
                Existing account email and password are not changed from this
                school profile editor.
              </p>
            )}

            <div className="admin-form-actions">
              <button
                type="button"
                className="admin-secondary"
                onClick={() => setModal("")}
              >
                Cancel
              </button>

              <button className="admin-primary">
                <Check size={15} /> Save school
              </button>
            </div>
          </form>
        </Modal>
      )}

      {modal === "participant" && (
        <Modal
          title={editing ? "Edit participant" : "Add participant"}
          onClose={() => setModal("")}
        >
          <form className="admin-form-grid" onSubmit={saveParticipant}>
            <SelectField
              label="School *"
              value={participantForm.school}
              onChange={v =>
                setParticipantForm(f => ({ ...f, school: v }))
              }
              options={[["", "Choose school"], ...schoolOptions]}
            />

            <Input
              label="Full name *"
              required
              value={participantForm.fullName}
              onChange={v =>
                setParticipantForm(f => ({ ...f, fullName: v }))
              }
            />

            <Input
              label="Scout rank"
              value={participantForm.scoutRank}
              onChange={v =>
                setParticipantForm(f => ({ ...f, scoutRank: v }))
              }
            />

            <Input
              label="Age"
              type="number"
              value={participantForm.age}
              onChange={v => setParticipantForm(f => ({ ...f, age: v }))}
            />

            <SelectField
              label="Gender"
              value={participantForm.gender}
              onChange={v =>
                setParticipantForm(f => ({
                  ...f,
                  gender: v,
                  eligibilityStatus:
                    v === "Female" ? "Needs admin review" : "Pending review",
                  reviewStatus: "Pending"
                }))
              }
              options={[
                ["", "Choose gender"],
                ["Male", "Male"],
                ["Female", "Female"]
              ]}
            />

            <Input
              label="Mobile number"
              value={participantForm.mobileNumber}
              onChange={v =>
                setParticipantForm(f => ({ ...f, mobileNumber: v }))
              }
            />

            <SelectField
              label="Admin review"
              value={participantForm.reviewStatus}
              onChange={v =>
                setParticipantForm(f => ({
                  ...f,
                  reviewStatus: v,
                  eligibilityStatus:
                    v === "Approved"
                      ? "Eligible"
                      : f.gender === "Female"
                        ? "Needs admin review"
                        : "Pending review"
                }))
              }
              options={["Pending", "Approved", "Rejected"].map(value => [
                value,
                value
              ])}
            />

            <Input
              label="Guardian name"
              value={participantForm.guardianName}
              onChange={v =>
                setParticipantForm(f => ({ ...f, guardianName: v }))
              }
            />

            <Input
              label="Guardian phone"
              value={participantForm.guardianPhone}
              onChange={v =>
                setParticipantForm(f => ({ ...f, guardianPhone: v }))
              }
            />

            <TextArea
              label="Notes"
              value={participantForm.notes}
              onChange={v => setParticipantForm(f => ({ ...f, notes: v }))}
            />

            <div className="admin-form-actions">
              <button
                type="button"
                className="admin-secondary"
                onClick={() => setModal("")}
              >
                Cancel
              </button>

              <button className="admin-primary">
                <Check size={15} /> Save participant
              </button>
            </div>
          </form>
        </Modal>
      )}
    </Shell>
  );
}
