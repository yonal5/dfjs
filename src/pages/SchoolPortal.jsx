
import { useEffect, useState } from "react";
import {
  Compass, UploadCloud, CheckCircle2, ArrowRight,
  Plus, Trash2
} from "lucide-react";
import api from "../api";
import Shell from "../components/Shell";
import FormField from "../components/FormField";
import { emptySchoolProfile } from "../constants/schoolFields";

const emptyPerson = () => ({
  fullName: "",
  age: "",
  gender: "",
  mobileNumber: "",
  role: ""
});

export default function SchoolPortal() {
  const [profile, setProfile] = useState(emptySchoolProfile);
  const [participants, setParticipants] = useState([]);
  const [leaders, setLeaders] = useState([]);
  const [guardians, setGuardians] = useState([]);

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
          const savedProfile = profileRes.data.profile;

          setProfile({
            ...emptySchoolProfile,
            ...savedProfile
          });

          setLeaders(savedProfile.leaders || []);
          setGuardians(savedProfile.guardians || []);
        }

        setParticipants(participantRes.data.participants || []);
      } catch {
        setError("Could not load registration details.");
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

  const updatePerson = (setter, index, name, value) => {
    setter(current =>
      current.map((person, i) =>
        i === index ? { ...person, [name]: value } : person
      )
    );
  };

  const addPerson = setter => {
    setter(current => [...current, emptyPerson()]);
  };

  const removePerson = (setter, index) => {
    if (!window.confirm("Remove this person's record?")) return;
    setter(current => current.filter((_, i) => i !== index));
  };

  const changeParticipantCount = event => {
    const count = Math.max(
      0,
      Math.min(200, Number(event.target.value) || 0)
    );

    if (count < participants.length) {
      if (!window.confirm(
        `Remove the last ${participants.length - count} scout records?`
      )) return;
    }

    setParticipants(current => {
      if (count < current.length) return current.slice(0, count);

      return [
        ...current,
        ...Array.from(
          { length: count - current.length },
          emptyPerson
        )
      ];
    });
  };

  const save = async event => {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    setError("");

    try {
      await api.put("/profile/me", {
        ...profile,
        participantCount: participants.length,
        leaderCount: leaders.length,
        otherAdultCount: guardians.length,
        leaders,
        guardians
      });

      await api.put("/participants/sync", {
        participants
      });

      setMessage("Registration saved successfully!");
    } catch (err) {
      setError(
        err.response?.data?.message || "Could not save registration."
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

  const renderPeople = (
    title,
    people,
    setter,
    type,
    roles
  ) => (
    <>
      <div className="form-divider" />

      <div className="participant-heading">
        <h2>{title}</h2>
        <span>{people.length} registered</span>
      </div>

      {people.map((person, index) => (
        <div className="participant-card" key={index}>
          <div className="participant-heading">
            <h3>{type} {index + 1}</h3>

            <button
              type="button"
              className="delete-btn"
              onClick={() => removePerson(setter, index)}
            >
              <Trash2 size={15} /> Remove
            </button>
          </div>

          <div className="form-grid">
            <label>
              Full name
              <input
                required
                value={person.fullName || ""}
                onChange={e =>
                  updatePerson(setter, index, "fullName", e.target.value)
                }
              />
            </label>

            <label>
              Age
              <input
                type="number"
                min="1"
                max="100"
                value={person.age || ""}
                onChange={e =>
                  updatePerson(setter, index, "age", e.target.value)
                }
              />
            </label>

            <label>
              Gender
              <select
                required
                value={person.gender || ""}
                onChange={e =>
                  updatePerson(setter, index, "gender", e.target.value)
                }
              >
                <option value="">Select gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
              </select>
            </label>

            <label>
              Mobile number
              <input
                value={person.mobileNumber || ""}
                onChange={e =>
                  updatePerson(setter, index, "mobileNumber", e.target.value)
                }
              />
            </label>

            <label className="wide">
              {type === "Scout" ? "Scout rank / membership" : "Role / position"}
              <select
                required
                value={person.role || person.scoutRank || ""}
                onChange={e =>
                  updatePerson(setter, index, "role", e.target.value)
                }
              >
                <option value="">Select {type.toLowerCase()} role</option>
                {roles.map(role => (
                  <option key={role} value={role}>{role}</option>
                ))}
              </select>
            </label>
          </div>

          {type === "Scout" && person.gender === "Female" && (
            <p className="error">
              This participant will be flagged for admin review because this is a boys-only hike.
            </p>
          )}
        </div>
      ))}

      <button
        type="button"
        className="button button-green"
        onClick={() => addPerson(setter)}
      >
        <Plus size={16} /> Add {type}
      </button>
    </>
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
            {field("School address", "schoolAddress", {
              required: true, type: "textarea", wide: true
            })}
            {field("District", "district", { required: true })}
            {field("Scout troop / group", "scoutGroup")}
          </div>

          <div className="form-divider" />

          <span className="eyebrow dark">02 / SCOUTS</span>
          <h2>Scout information</h2>

          <label>
            Number of scouts
            <input
              type="number"
              min="0"
              max="200"
              value={participants.length}
              onChange={changeParticipantCount}
            />
          </label>

          {participants.map((person, index) => (
            <div className="participant-card" key={index}>
              <div className="participant-heading">
                <h3>Scout {index + 1}</h3>

                <button
                  type="button"
                  className="delete-btn"
                  onClick={() => removePerson(setParticipants, index)}
                >
                  <Trash2 size={15} /> Remove
                </button>
              </div>

              <div className="form-grid">
                <label>
                  Full name
                  <input
                    required
                    value={person.fullName || ""}
                    onChange={e =>
                      updatePerson(setParticipants, index, "fullName", e.target.value)
                    }
                  />
                </label>

                <label>
                  Age
                  <input
                    type="number"
                    min="1"
                    max="100"
                    required
                    value={person.age || ""}
                    onChange={e =>
                      updatePerson(setParticipants, index, "age", e.target.value)
                    }
                  />
                </label>

                <label>
                  Gender
                  <select
                    required
                    value={person.gender || ""}
                    onChange={e =>
                      updatePerson(setParticipants, index, "gender", e.target.value)
                    }
                  >
                    <option value="">Select gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                </label>

                <label>
                  Mobile number
                  <input
                    value={person.mobileNumber || ""}
                    onChange={e =>
                      updatePerson(setParticipants, index, "mobileNumber", e.target.value)
                    }
                  />
                </label>

                <label className="wide">
                  Scout rank / membership
                  <select
                    required
                    value={person.scoutRank || person.role || ""}
                    onChange={e =>
                      updatePerson(setParticipants, index, "scoutRank", e.target.value)
                    }
                  >
                    <option value="">Select membership</option>
                    <option value="Cub Scout">Cub Scout</option>
                    <option value="Scout">Scout</option>
                    <option value="Senior Scout">Senior Scout</option>
                    <option value="Rover Scout">Rover Scout</option>
                    <option value="Other">Other</option>
                  </select>
                </label>
              </div>

              {person.gender === "Female" && (
                <p className="error">
                  This participant will be flagged for admin review because this is a boys-only hike.
                </p>
              )}
            </div>
          ))}

          {renderPeople(
            "Scout leaders",
            leaders,
            setLeaders,
            "Leader",
            ["Scout Leader", "Assistant Scout Leader", "Group Scout Leader", "Other"]
          )}

          {renderPeople(
            "Guardians / accompanying adults",
            guardians,
            setGuardians,
            "Guardian",
            ["Parent / Guardian", "Teacher", "Scout Leader", "Other"]
          )}

          <div className="form-divider" />

          <span className="eyebrow dark">03 / MAIN CONTACT</span>
          <h2>Contact details</h2>

          <div className="form-grid">
            {field("Contact person's full name", "contactPersonName", { required: true })}
            {field("Contact number", "contactPersonPhone", { required: true })}
            {field("Position at school", "contactPersonPosition", { wide: true })}
            {field("Additional information", "notes", {
              type: "textarea", wide: true
            })}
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
