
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
        <main className="flex min-h-[60vh] items-center justify-center gap-3">
          <RefreshCw size={25} className="animate-spin" />
          <p>Preparing your school profile...</p>
        </main>
      </Shell>
    );
  }

  return (
    <Shell>
      <main className="mx-auto w-full max-w-6xl space-y-6 px-4 py-8 sm:px-8">

        {/* PAGE HEADER */}
        <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#20291f] p-6 text-white [&_h1]:my-3 [&_h1]:text-3xl [&_h1]:font-bold [&_p]:text-white/70">
          <div>
            <span className="block text-xs font-bold uppercase tracking-widest text-[#92702d]">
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

          <div className="flex items-center gap-3 rounded-xl bg-white/10 p-4 text-[#d9a621] text-xs font-bold">
            <School size={29} />
            <span>SCHOOL<br />PROFILE</span>
          </div>
        </section>

        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>
        )}

        {message && (
          <div className="flex items-center gap-2 rounded-lg bg-green-50 p-3 text-sm text-green-800">{message}</div>
        )}

        {/* SCHOOL DETAILS */}
        <section className="rounded-2xl border border-[#deded4] bg-white p-5 shadow-sm sm:p-7 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="block text-xs font-bold uppercase tracking-widest text-[#92702d]">
                SCHOOL INFORMATION
              </span>

              <h2>
                {profile?.schoolName || "School details"}
              </h2>
            </div>

            <span className="inline-flex items-center gap-1 rounded-full bg-[#edf2e8] px-3 py-1 text-xs font-semibold text-[#55734a]">
              {profile?.status || "Draft"}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

            <div className="flex items-start gap-3 rounded-xl bg-[#f5f3eb] p-4 [&_svg]:shrink-0 [&_small]:block [&_small]:text-gray-500 [&_strong]:break-words">
              <MapPin size={18} />
              <div>
                <small>School address</small>
                <strong>
                  {profile?.schoolAddress || "Not provided"}
                </strong>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-xl bg-[#f5f3eb] p-4 [&_svg]:shrink-0 [&_small]:block [&_small]:text-gray-500 [&_strong]:break-words">
              <School size={18} />
              <div>
                <small>District</small>
                <strong>
                  {profile?.district || "Not provided"}
                </strong>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-xl bg-[#f5f3eb] p-4 [&_svg]:shrink-0 [&_small]:block [&_small]:text-gray-500 [&_strong]:break-words">
              <Users size={18} />
              <div>
                <small>Scout group</small>
                <strong>
                  {profile?.scoutGroup || "Not provided"}
                </strong>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-xl bg-[#f5f3eb] p-4 [&_svg]:shrink-0 [&_small]:block [&_small]:text-gray-500 [&_strong]:break-words">
              <Phone size={18} />
              <div>
                <small>School telephone</small>
                <strong>
                  {profile?.schoolPhone || "Not provided"}
                </strong>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-xl bg-[#f5f3eb] p-4 [&_svg]:shrink-0 [&_small]:block [&_small]:text-gray-500 [&_strong]:break-words">
              <UserRound size={18} />
              <div>
                <small>Responsible adult</small>
                <strong>
                  {profile?.guardianName || "Not provided"}
                </strong>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-xl bg-[#f5f3eb] p-4 [&_svg]:shrink-0 [&_small]:block [&_small]:text-gray-500 [&_strong]:break-words">
              <Phone size={18} />
              <div>
                <small>Guardian contact</small>
                <strong>
                  {profile?.guardianPhone || "Not provided"}
                </strong>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-xl bg-[#f5f3eb] p-4 [&_svg]:shrink-0 [&_small]:block [&_small]:text-gray-500 [&_strong]:break-words">
              <UserRound size={18} />
              <div>
                <small>Main contact person</small>
                <strong>
                  {profile?.contactPersonName || "Not provided"}
                </strong>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-xl bg-[#f5f3eb] p-4 [&_svg]:shrink-0 [&_small]:block [&_small]:text-gray-500 [&_strong]:break-words">
              <Phone size={18} />
              <div>
                <small>Main contact number</small>
                <strong>
                  {profile?.contactPersonPhone || "Not provided"}
                </strong>
              </div>
            </div>

          </div>

          <Link to="/portal" className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#deded4] bg-white px-4 py-2 text-sm font-semibold hover:bg-[#f5f3eb]">
            <Pencil size={15} />
            Edit school information
            <ArrowRight size={15} />
          </Link>
        </section>

        {/* PARTICIPANT STATISTICS */}
        <section className="grid gap-4 sm:grid-cols-3">

          <article className="rounded-2xl border border-[#deded4] bg-white p-5 shadow-sm sm:p-7 grid gap-3 [&_span]:flex [&_span]:items-center [&_span]:gap-2 [&_span]:text-xs [&_strong]:text-3xl [&_small]:text-gray-500">
            <span>
              <Users size={18} /> REGISTERED PARTICIPANTS
            </span>

            <strong>{participants.length}</strong>

            <small>Total registered participants</small>
          </article>

          <article className="rounded-2xl border border-[#deded4] bg-white p-5 shadow-sm sm:p-7 grid gap-3 [&_span]:flex [&_span]:items-center [&_span]:gap-2 [&_span]:text-xs [&_strong]:text-3xl [&_small]:text-gray-500">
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

          <article className="rounded-2xl border border-[#deded4] bg-white p-5 shadow-sm sm:p-7 grid gap-3 [&_span]:flex [&_span]:items-center [&_span]:gap-2 [&_span]:text-xs [&_strong]:text-3xl [&_small]:text-gray-500">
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
        <section className="rounded-2xl border border-[#deded4] bg-white p-5 shadow-sm sm:p-7 space-y-5">

          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="block text-xs font-bold uppercase tracking-widest text-[#92702d]">
                PARTICIPANT REGISTER
              </span>

              <h2>Registered participants</h2>

              <p className="text-sm text-gray-500">
                All participants registered under your school.
              </p>
            </div>

            <span className="inline-flex items-center gap-1 rounded-full bg-[#edf2e8] px-3 py-1 text-xs font-semibold text-[#55734a]">
              {participants.length} TOTAL
            </span>
          </div>

          {participants.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] border-collapse text-left text-sm [&_th]:bg-[#f5f3eb] [&_th]:p-3 [&_td]:border-b [&_td]:border-[#eee] [&_td]:p-3 [&_small]:block [&_small]:text-gray-500">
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
                        <div className="flex items-center gap-3">
                          <span>{String(index + 1).padStart(2, "0")}</span>
                          <strong>{participant.fullName}</strong>
                        </div>
                      </td>

                      <td>{participant.age ?? "—"}</td>

                      <td>{participant.gender || "—"}</td>

                      <td>{participant.mobileNumber || "—"}</td>

                      <td>
                        <span className={`inline-flex rounded-full px-2 py-1 text-xs font-semibold ${
                          participant.reviewStatus === "Approved"
                            ? "bg-green-50 text-green-700"
                            : participant.reviewStatus === "Rejected"
                            ? "bg-red-50 text-red-700"
                            : "bg-amber-50 text-amber-700"
                        }`}>
                          {participant.reviewStatus || "Pending"}
                        </span>

                        {participant.gender === "Female" && (
                          <small className="block text-xs text-amber-700">
                            Admin review required
                          </small>
                        )}
                      </td>

                      <td>
                        <div className="flex items-center gap-3 [&_button]:p-2">
                          <button
                            type="button"
                            onClick={() => editParticipant(participant)}
                            aria-label="Edit participant"
                          >
                            <Pencil size={15} />
                          </button>

                          <button
                            type="button"
                            className="inline-flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-red-700 hover:bg-red-100"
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
            <div className="grid justify-items-center gap-3 p-8 text-center text-gray-500">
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
        <section className="rounded-2xl border border-[#deded4] bg-white p-5 shadow-sm sm:p-7 space-y-5">

          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="block text-xs font-bold uppercase tracking-widest text-[#92702d]">
                PARTICIPANT MANAGEMENT
              </span>

              <h2>
                {editing ? "Edit participant" : "Register a participant"}
              </h2>

              <p className="text-sm text-gray-500">
                Enter the participant's information below.
              </p>
            </div>

            {editing && (
              <button
                type="button"
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#deded4] bg-white px-4 py-2 text-sm font-semibold hover:bg-[#f5f3eb]"
                onClick={resetForm}
              >
                <X size={15} /> Cancel
              </button>
            )}
          </div>

          <form onSubmit={saveParticipant}>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 [&_input]:w-full [&_input]:rounded-lg [&_input]:border [&_input]:border-gray-300 [&_input]:p-3 [&_textarea]:w-full [&_textarea]:rounded-lg [&_textarea]:border [&_textarea]:border-gray-300 [&_textarea]:p-3 [&_select]:w-full [&_select]:rounded-lg [&_select]:border [&_select]:border-gray-300 [&_select]:p-3 [&_label]:grid [&_label]:gap-2 [&_label]:text-sm [&_label]:font-semibold">

              <label>
                Full name *
                <input className="w-full min-w-0 rounded-lg border border-[#deded4] bg-white px-3 py-3 text-sm font-normal outline-none focus:border-[#92702d]"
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
                <input className="w-full min-w-0 rounded-lg border border-[#deded4] bg-white px-3 py-3 text-sm font-normal outline-none focus:border-[#92702d]"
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
                <select className="w-full min-w-0 rounded-lg border border-[#deded4] bg-white px-3 py-3 text-sm font-normal outline-none focus:border-[#92702d]"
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
                <input className="w-full min-w-0 rounded-lg border border-[#deded4] bg-white px-3 py-3 text-sm font-normal outline-none focus:border-[#92702d]"
                  name="mobileNumber"
                  value={form.mobileNumber}
                  onChange={updateField}
                  placeholder="Enter mobile number"
                />
              </label>

            </div>

            {form.gender === "Female" && (
              <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                This programme is currently boys-only.
                This participant will be flagged for Admin review.
                The record will not be automatically deleted.
              </div>
            )}

            <p className="my-4 text-sm text-gray-500">
              Participant records are saved to the database.
              The administration team makes the final review decision.
            </p>

            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#20291f] px-4 py-3 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-50"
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
