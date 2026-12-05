
import { useEffect, useState } from "react";
import { Compass, UploadCloud, CheckCircle2, ArrowRight, Plus, Trash2 } from "lucide-react";
import api from "../api";
import Shell from "../components/Shell";
import FormField from "../components/FormField";
import { emptySchoolProfile } from "../constants/schoolFields";

const emptyParticipant = () => ({
  fullName: "",
  age: "",
  gender: "",
  mobileNumber: "",
  scoutRank: ""
});

export default function SchoolPortal() {
  const [profile, setProfile] = useState(emptySchoolProfile);
  const [participants, setParticipants] = useState([]);
  const [participantCount, setParticipantCount] = useState(0);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const [profileRes, participantRes] = await Promise.all([
          api.get("/profile/me"),
          api.get("/participants/me")
        ]);

        if (profileRes.data.profile) {
          setProfile({
            ...emptySchoolProfile,
            ...profileRes.data.profile
          });
        }

        const saved = participantRes.data.participants || [];
        setParticipants(saved);
        setParticipantCount(saved.length);
      } catch (err) {
        setError("Could not load school or participant details.");
      }
    };

    load();
  }, []);

  const change = event => {
    setProfile(current => ({
      ...current,
      [event.target.name]: event.target.value
    }));
  };

  const changeCount = event => {
    const newCount = Math.max(0, Math.min(200, Number(event.target.value) || 0));

    if (newCount < participants.length) {
      const confirmed = window.confirm(
        `You are reducing the participant count. The last ${participants.length - newCount} participant records will be deleted when you save. Continue?`
      );

      if (!confirmed) return;
    }

    setParticipantCount(newCount);

    setParticipants(current => {
      if (newCount < current.length) {
        return current.slice(0, newCount);
      }

      return [
        ...current,
        ...Array.from(
          { length: newCount - current.length },
          emptyParticipant
        )
      ];
    });
  };

  const updateParticipant = (index, name, value) => {
    setParticipants(current =>
      current.map((participant, i) =>
        i === index
          ? { ...participant, [name]: value }
          : participant
      )
    );
  };

  const save = async event => {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    setError("");

    try {
      await api.put("/profile/me", {
        ...profile,
        participantCount
      });

      await api.put("/participants/sync", {
        participants
      });

      setMessage("School and participant registration saved successfully!");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Could not save registration."
      );
    } finally {
      setBusy(false);
    }
  };

  const upload = async event => {
    const file = event.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);

    try {
      await api.post("/uploads", formData);
      setMessage("File uploaded successfully.");
    } catch (err) {
      setError(err.response?.data?.message || "Upload failed.");
    } finally {
      event.target.value = "";
    }
  };

  const field = (label, name, options = {}) => (
    <FormField
      key={name}
      label={label}
      name={name}
      value={profile[name] ?? ""}
      onChange={change}
      {...options}
    />
  );

  return (
    <Shell>
      <main className="portal">
        <div className="portal-heading">
          <div>
            <span className="eyebrow dark">SCHOOL REGISTRATION PORTAL</span>
            <h1>Your school,<br /><em>your adventure.</em></h1>
            <p>Complete your school's Scout Hike registration.</p>
          </div>

          <div className="portal-badge">
            <Compass size={28} />
            <span>SCHOOL<br />PROFILE</span>
          </div>
        </div>

        <form className="profile-card" onSubmit={save}>
          <span className="eyebrow dark">01 / SCHOOL INFORMATION</span>
          <h2>School details</h2>

          <div className="form-grid">
            {field("School name", "schoolName", { required: true })}
            {field("School telephone", "schoolPhone", { required: true })}
            {field("School address", "schoolAddress", { required: true, type: "textarea", wide: true })}
            {field("District", "district", { required: true })}
            {field("Scout troop / group", "scoutGroup")}
          </div>

          <div className="form-divider" />

          <span className="eyebrow dark">02 / PARTICIPANTS</span>
          <h2>Group details</h2>
          <p className="muted">
            Enter the number of scouts participating in the hike.
          </p>

          <div className="form-grid">
            <label>
              Number of participants
              <input
                type="number"
                min="0"
                max="200"
                value={participantCount}
                onChange={changeCount}
                required
              />
            </label>

            {field("Number of scout leaders", "leaderCount", { required: true, type: "number" })}
            {field("Other accompanying adults", "otherAdultCount", { type: "number" })}
          </div>

          {participants.length > 0 && (
            <>
              <div className="form-divider" />

              <div className="participant-heading">
                <h2>Scout information</h2>
                <span>{participants.length} participants</span>
              </div>

              {participants.map((participant, index) => (
                <div className="participant-card" key={index}>
                  <h3>Participant {index + 1}</h3>

                  <div className="form-grid">
                    <label>
                      Full name
                      <input
                        required
                        value={participant.fullName}
                        onChange={e => updateParticipant(index, "fullName", e.target.value)}
                      />
                    </label>

                    <label>
                      Age
                      <input
                        type="number"
                        min="1"
                        max="100"
                        required
                        value={participant.age}
                        onChange={e => updateParticipant(index, "age", e.target.value)}
                      />
                    </label>

                    <label>
                      Gender
                      <select
                        required
                        value={participant.gender}
                        onChange={e => updateParticipant(index, "gender", e.target.value)}
                      >
                        <option value="">Select gender</option>
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                      </select>
                    </label>

                    <label>
                      Mobile number (optional)
                      <input
                        value={participant.mobileNumber}
                        onChange={e => updateParticipant(index, "mobileNumber", e.target.value)}
                      />
                    </label>

                    <label>
                      Scout rank / membership
                      <select
                        required
                        value={participant.scoutRank}
                        onChange={e =>
                          updateParticipant(index, "scoutRank", e.target.value)
                        }
                      >
                        <option value="">Select membership</option>
                        <option value="Cub Scout">Cub Scout</option>
                        <option value="Scout">Scout</option>
                        <option value="Senior Scout">Senior Scout</option>
                        <option value="Rover Scout">Rover Scout</option>
                        <option value="Scout Leader">Scout Leader</option>
                        <option value="Assistant Scout Leader">Assistant Scout Leader</option>
                        <option value="Other">Other</option>
                      </select>
                    </label>
                  </div>

                  {participant.gender === "Female" && (
                    <p className="error">
                      This participant will be flagged for admin review because this is a boys-only hike.
                    </p>
                  )}
                </div>
              ))}
            </>
          )}

          <div className="form-divider" />

          <span className="eyebrow dark">03 / GUARDIAN</span>
          <h2>Responsible adult</h2>

          <div className="form-grid">
            {field("Guardian / responsible leader name", "guardianName", { required: true })}
            {field("Guardian contact number", "guardianPhone", { required: true })}
            {field("Guardian email", "guardianEmail", { type: "email" })}
            {field("Relationship / position", "guardianRole", {
              options: ["Scout Leader", "Teacher", "Parent / Guardian", "Other"]
            })}
          </div>

          <div className="form-divider" />

          <span className="eyebrow dark">04 / MAIN CONTACT</span>
          <h2>Contact details</h2>

          <div className="form-grid">
            {field("Contact person's full name", "contactPersonName", { required: true })}
            {field("Contact number", "contactPersonPhone", { required: true })}
            {field("Position at school", "contactPersonPosition", { wide: true })}
            {field("Additional information", "notes", { type: "textarea", wide: true })}
          </div>

          <div className="upload-row">
            <div>
              <UploadCloud size={22} />
              <div>
                <strong>Supporting file</strong>
                <small>JPG, PNG, WEBP or PDF · max 8 MB</small>
              </div>
            </div>

            <label className="upload-button">
              Choose file
              <input
                type="file"
                accept=".jpg,.jpeg,.png,.webp,.pdf"
                onChange={upload}
              />
            </label>
          </div>

          {message && (
            <div className="success">
              <CheckCircle2 size={16} /> {message}
            </div>
          )}

          {error && <div className="error">{error}</div>}

          <button className="button button-green" disabled={busy}>
            {busy ? "Saving..." : "Save school registration"}
            <ArrowRight size={16} />
          </button>
        </form>
      </main>
    </Shell>
  );
}
