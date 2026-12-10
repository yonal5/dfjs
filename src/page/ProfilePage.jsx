
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  School,
  Users,
  MapPin,
  Phone,
  Pencil,
  Trash2,
  Plus,
  RefreshCw,
  ShieldCheck,
  UserRound,
  ArrowRight,
  X,
  Save
} from "lucide-react";

import api from "../api";
import Shell from "../components/Shell";

const emptyParticipant = {
  fullName: "",
  age: "",
  gender: "",
  mobileNumber: ""
};

export default function ProfilePage() {
  const [profile, setProfile] = useState(null);
  const [participants, setParticipants] = useState([]);
  const [form, setForm] = useState(emptyParticipant);

  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadProfile = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [schoolResponse, participantResponse] =
        await Promise.all([
          api.get("/profile/me"),
          api.get("/profile/participants")
        ]);

      setProfile(schoolResponse.data.profile);
      setParticipants(
        participantResponse.data.participants || []
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load your school profile."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const updateField = (event) => {
    const { name, value } = event.target;

    setForm(current => ({
      ...current,
      [name]: value
    }));
  };

  const resetForm = () => {
    setForm(emptyParticipant);
    setEditing(null);
  };

  const saveParticipant = async (event) => {
    event.preventDefault();

    setSaving(true);
    setError("");
    setMessage("");

    try {
      if (editing) {
        await api.patch(
          `/profile/participants/${editing}`,
          form
        );

        setMessage("Participant information updated.");
      } else {
        await api.post("/profile/participants", form);

        setMessage("Participant successfully registered.");
      }

      resetForm();
      await loadProfile();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to save participant."
      );
    } finally {
      setSaving(false);
    }
  };

  const editParticipant = (participant) => {
    setEditing(participant._id);

    setForm({
      fullName: participant.fullName || "",
      age: participant.age ?? "",
      gender: participant.gender || "",
      mobileNumber: participant.mobileNumber || ""
    });

    window.scrollTo({
      top: document.body.scrollHeight,
      behavior: "smooth"
    });
  };

  const deleteParticipant = async (participant) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${participant.fullName}?`
    );

    if (!confirmed) return;

    setError("");
    setMessage("");

    try {
      await api.delete(
        `/profile/participants/${participant._id}`
      );

      setMessage("Participant deleted successfully.");
      await loadProfile();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to delete participant."
      );
    }
  };

  if (loading) {
    return (
      <Shell>
        <main className="profile-page-loading">
          <RefreshCw size={25} className="spin" />
          <p>Preparing your school profile...</p>
        </main>
      </Shell>
    );
  }

  return (
    <Shell>
      <main className="portal profile-page">

        {/* PAGE HEADER */}
        <section className="portal-heading">
          <div>
            <span className="eyebrow dark">
              SCHOOL ACCOUNT / PROFILE
            </span>

            <h1>
              Your school <em>profile.</em>
            </h1>

            <p>
              Manage your school information and registered
              Scout Hike participants.
            </p>
          </div>

          <div className="portal-badge">
            <School size={29} />
            <span>SCHOOL<br />PROFILE</span>
          </div>
        </section>

        {error && (
          <div className="error">{error}</div>
        )}

        {message && (
          <div className="success">{message}</div>
        )}

        {/* SCHOOL DETAILS */}
        <section className="profile-card profile-section">
          <div className="profile-section-heading">
            <div>
              <span className="eyebrow dark">
                SCHOOL INFORMATION
              </span>

              <h2>
                {profile?.schoolName || "School details"}
              </h2>
            </div>

            <span className="status-pill">
              {profile?.status || "Draft"}
            </span>
          </div>

          <div className="school-details-grid">

            <div className="school-detail">
              <MapPin size={18} />
              <div>
                <small>School address</small>
                <strong>
                  {profile?.schoolAddress || "Not provided"}
                </strong>
              </div>
            </div>

            <div className="school-detail">
              <School size={18} />
              <div>
                <small>District</small>
                <strong>
                  {profile?.district || "Not provided"}
                </strong>
              </div>
            </div>

            <div className="school-detail">
              <Users size={18} />
              <div>
                <small>Scout group</small>
                <strong>
                  {profile?.scoutGroup || "Not provided"}
                </strong>
              </div>
            </div>

            <div className="school-detail">
              <Phone size={18} />
              <div>
                <small>School telephone</small>
                <strong>
                  {profile?.schoolPhone || "Not provided"}
                </strong>
              </div>
            </div>

            <div className="school-detail">
              <UserRound size={18} />
              <div>
                <small>Responsible adult</small>
                <strong>
                  {profile?.guardianName || "Not provided"}
                </strong>
              </div>
            </div>

            <div className="school-detail">
              <Phone size={18} />
              <div>
                <small>Guardian contact</small>
                <strong>
                  {profile?.guardianPhone || "Not provided"}
                </strong>
              </div>
            </div>

            <div className="school-detail">
              <UserRound size={18} />
              <div>
                <small>Main contact person</small>
                <strong>
                  {profile?.contactPersonName || "Not provided"}
                </strong>
              </div>
            </div>

            <div className="school-detail">
              <Phone size={18} />
              <div>
                <small>Main contact number</small>
                <strong>
                  {profile?.contactPersonPhone || "Not provided"}
                </strong>
              </div>
            </div>

          </div>

          <Link to="/portal" className="profile-edit-link">
            <Pencil size={15} />
            Edit school information
            <ArrowRight size={15} />
          </Link>
        </section>

        {/* PARTICIPANT STATISTICS */}
        <section className="profile-stat-grid">

          <article className="profile-stat">
            <span>
              <Users size={18} /> REGISTERED PARTICIPANTS
            </span>

            <strong>{participants.length}</strong>

            <small>Total registered participants</small>
          </article>

          <article className="profile-stat">
            <span>
              <ShieldCheck size={18} /> APPROVED
            </span>

            <strong>
              {participants.filter(
                p => p.reviewStatus === "Approved"
              ).length}
            </strong>

            <small>Approved by administration</small>
          </article>

          <article className="profile-stat">
            <span>
              <RefreshCw size={18} /> PENDING REVIEW
            </span>

            <strong>
              {participants.filter(
                p => p.reviewStatus === "Pending"
              ).length}
            </strong>

            <small>Waiting for admin review</small>
          </article>

        </section>

        {/* PARTICIPANT REGISTER */}
        <section className="profile-card profile-section">

          <div className="profile-section-heading">
            <div>
              <span className="eyebrow dark">
                PARTICIPANT REGISTER
              </span>

              <h2>Registered participants</h2>

              <p className="muted">
                All participants registered under your school.
              </p>
            </div>

            <span className="status-pill">
              {participants.length} TOTAL
            </span>
          </div>

          {participants.length > 0 ? (
            <div className="table-wrap">
              <table className="participant-table">
                <thead>
                  <tr>
                    <th>PARTICIPANT</th>
                    <th>AGE</th>
                    <th>GENDER</th>
                    <th>MOBILE</th>
                    <th>ADMIN REVIEW</th>
                    <th>ACTIONS</th>
                  </tr>
                </thead>

                <tbody>
                  {participants.map((participant, index) => (
                    <tr key={participant._id}>
                      <td>
                        <div className="participant-name">
                          <span>{String(index + 1).padStart(2, "0")}</span>
                          <strong>{participant.fullName}</strong>
                        </div>
                      </td>

                      <td>{participant.age ?? "—"}</td>

                      <td>{participant.gender || "—"}</td>

                      <td>{participant.mobileNumber || "—"}</td>

                      <td>
                        <span className={`review-status ${
                          participant.reviewStatus === "Approved"
                            ? "approved"
                            : participant.reviewStatus === "Rejected"
                            ? "rejected"
                            : "pending"
                        }`}>
                          {participant.reviewStatus || "Pending"}
                        </span>

                        {participant.gender === "Female" && (
                          <small className="eligibility-warning">
                            Admin review required
                          </small>
                        )}
                      </td>

                      <td>
                        <div className="participant-actions">
                          <button
                            type="button"
                            onClick={() => editParticipant(participant)}
                            aria-label="Edit participant"
                          >
                            <Pencil size={15} />
                          </button>

                          <button
                            type="button"
                            className="delete-action"
                            onClick={() => deleteParticipant(participant)}
                            aria-label="Delete participant"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="profile-empty">
              <Users size={35} />
              <h3>No participants registered yet</h3>
              <p>
                Add your first Scout Hike participant using
                the registration form below.
              </p>
            </div>
          )}
        </section>

        {/* ADD / EDIT PARTICIPANT */}
        <section className="profile-card profile-section participant-form-section">

          <div className="profile-section-heading">
            <div>
              <span className="eyebrow dark">
                PARTICIPANT MANAGEMENT
              </span>

              <h2>
                {editing ? "Edit participant" : "Register a participant"}
              </h2>

              <p className="muted">
                Enter the participant's information below.
              </p>
            </div>

            {editing && (
              <button
                type="button"
                className="cancel-edit"
                onClick={resetForm}
              >
                <X size={15} /> Cancel
              </button>
            )}
          </div>

          <form onSubmit={saveParticipant}>

            <div className="form-grid">

              <label>
                Full name *
                <input
                  name="fullName"
                  value={form.fullName}
                  onChange={updateField}
                  placeholder="Enter participant's full name"
                  required
                  maxLength={120}
                />
              </label>

              <label>
                Age
                <input
                  name="age"
                  type="number"
                  min="1"
                  max="100"
                  value={form.age}
                  onChange={updateField}
                  placeholder="Enter age"
                />
              </label>

              <label>
                Gender
                <select
                  name="gender"
                  value={form.gender}
                  onChange={updateField}
                >
                  <option value="">Choose gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                </select>
              </label>

              <label>
                Mobile number (optional)
                <input
                  name="mobileNumber"
                  value={form.mobileNumber}
                  onChange={updateField}
                  placeholder="Enter mobile number"
                />
              </label>

            </div>

            {form.gender === "Female" && (
              <div className="error">
                This programme is currently boys-only.
                This participant will be flagged for Admin review.
                The record will not be automatically deleted.
              </div>
            )}

            <p className="muted participant-note">
              Participant records are saved to the database.
              The administration team makes the final review decision.
            </p>

            <button
              type="submit"
              className="button button-green"
              disabled={saving}
            >
              {saving ? (
                <RefreshCw size={16} />
              ) : editing ? (
                <Save size={16} />
              ) : (
                <Plus size={16} />
              )}

              {saving
                ? "Saving..."
                : editing
                ? "Update participant"
                : "Register participant"}
            </button>

          </form>
        </section>

      </main>
    </Shell>
  );
}
