import { useEffect, useState } from "react";
import {
  ArrowRight, CalendarDays, CheckCircle2, Compass, Eye, Plus,
  Target, Trash2, UploadCloud
} from "lucide-react";

import api from "../api";
import Shell from "../components/Shell";
import FormField from "../components/FormField";
import { emptySchoolProfile } from "../constants/schoolFields";

const emptyDocuments = {
  birthCertificate: false,
  postalIdentity: false,
  parentsAcceptance: false,
  healthApplication: false
};

const createClientKey = () =>
  `person-${Date.now()}-${Math.random().toString(36).slice(2)}`;

const emptyPerson = () => ({
  clientKey: createClientKey(),
  fullName: "",
  age: "",
  gender: "",
  mobileNumber: "",
  role: ""
});

const emptyRecordForm = () => ({
  title: "",
  description: "",
  recordDate: new Date().toISOString().slice(0, 10)
});

const getErrorMessage = (error, fallback) =>
  error.response?.data?.message || fallback;

export default function SchoolPortal() {
  const [profile, setProfile] = useState(emptySchoolProfile);
  const [participants, setParticipants] = useState([]);
  const [leaders, setLeaders] = useState([]);
  const [guardians, setGuardians] = useState([]);
  const [records, setRecords] = useState([]);
  const [activeCategory, setActiveCategory] = useState("Observation");
  const [selectedScoutId, setSelectedScoutId] = useState("");
  const [recordForm, setRecordForm] = useState(emptyRecordForm);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [recordBusy, setRecordBusy] = useState(false);
  const [uploadBusy, setUploadBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;

    const load = async () => {
      try {
        const profileRes = await api.get("/profile/me");

        if (!mounted) return;

        const savedProfile = profileRes.data.profile || {};
        let savedParticipants = [];
        let savedRecords = [];

        if (profileRes.data.profile) {
          const [participantRes, recordsRes] = await Promise.all([
            api.get("/participants/me"),
            api.get("/scout-records/me")
          ]);
          savedParticipants = participantRes.data.participants || [];
          savedRecords = recordsRes.data.records || [];
        }

        if (!mounted) return;

        setProfile({
          ...emptySchoolProfile,
          ...savedProfile,
          applicationDocuments: {
            ...emptyDocuments,
            ...(savedProfile.applicationDocuments || {})
          }
        });
        setParticipants(savedParticipants);
        setLeaders((savedProfile.leaders || []).map(person => ({
          ...person,
          clientKey: person.clientKey || createClientKey()
        })));
        setGuardians((savedProfile.guardians || []).map(person => ({
          ...person,
          clientKey: person.clientKey || createClientKey()
        })));
        setRecords(savedRecords);
        setSelectedScoutId(savedParticipants[0]?._id || "");
      } catch (loadError) {
        if (mounted) {
          setError(getErrorMessage(loadError, "Could not load registration details."));
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };

    load();
    return () => {
      mounted = false;
    };
  }, []);

  const change = event => {
    const { name, value } = event.target;
    setProfile(current => ({ ...current, [name]: value }));
  };

  const updatePerson = (setter, index, name, value) => {
    setter(current => current.map((person, personIndex) =>
      personIndex === index ? { ...person, [name]: value } : person
    ));
  };

  const addPerson = setter => {
    setter(current => [...current, emptyPerson()]);
  };

  const removePerson = (setter, index, type) => {
    if (!window.confirm(`Remove this ${type.toLowerCase()}'s record?`)) return;
    setter(current => current.filter((_, personIndex) => personIndex !== index));
  };

  const changeParticipantCount = event => {
    const count = Math.max(0, Math.min(200, Number(event.target.value) || 0));

    if (count < participants.length && !window.confirm(
      `Remove the last ${participants.length - count} scout records?`
    )) return;

    setParticipants(current => {
      if (count < current.length) return current.slice(0, count);
      return [...current, ...Array.from({ length: count - current.length }, emptyPerson)];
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
        guardians,
        applicationDocuments: {
          ...emptyDocuments,
          ...(profile.applicationDocuments || {})
        }
      });

      const participantRes = await api.put("/participants/sync", { participants });
      const savedParticipants = participantRes.data.participants || [];
      setParticipants(savedParticipants);
      setSelectedScoutId(current =>
        savedParticipants.some(person => String(person._id) === String(current))
          ? current
          : savedParticipants[0]?._id || ""
      );
      setMessage("Registration saved successfully!");
    } catch (saveError) {
      setError(getErrorMessage(saveError, "Could not save registration."));
    } finally {
      setBusy(false);
    }
  };

  const saveScoutRecord = async () => {
    if (!selectedScoutId) {
      setError("Save your school registration before adding a scout record.");
      return;
    }

    setRecordBusy(true);
    setMessage("");
    setError("");

    try {
      const response = await api.post("/scout-records", {
        participantId: selectedScoutId,
        category: activeCategory,
        ...recordForm
      });
      setRecords(current => [response.data.record, ...current]);
      setRecordForm(emptyRecordForm());
      setMessage(`${activeCategory} saved successfully.`);
    } catch (recordError) {
      setError(getErrorMessage(recordError, `Could not save ${activeCategory.toLowerCase()}.`));
    } finally {
      setRecordBusy(false);
    }
  };

  const deleteScoutRecord = async recordId => {
    if (!window.confirm("Delete this scout record?")) return;
    setMessage("");
    setError("");

    try {
      await api.delete(`/scout-records/${recordId}`);
      setRecords(current => current.filter(record => record._id !== recordId));
      setMessage("Scout record deleted.");
    } catch (deleteError) {
      setError(getErrorMessage(deleteError, "Could not delete scout record."));
    }
  };

  const upload = async event => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploadBusy(true);
    setMessage("");
    setError("");

    try {
      const formData = new FormData();
      formData.append("file", file);
      await api.post("/uploads", formData);
      setMessage("File uploaded successfully.");
    } catch (uploadError) {
      setError(getErrorMessage(uploadError, "Upload failed."));
    } finally {
      setUploadBusy(false);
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

  const renderPeople = (title, people, setter, type, roles) => (
    <>
      <div className="form-divider" />
      <div className="participant-heading">
        <h2>{title}</h2>
        <span>{people.length} registered</span>
      </div>

      {people.map((person, index) => (
        <div className="participant-card" key={person.clientKey}>
          <div className="participant-heading">
            <h3>{type} {index + 1}</h3>
            <button
              type="button"
              className="delete-btn"
              onClick={() => removePerson(setter, index, type)}
            >
              <Trash2 size={15} /> Remove
            </button>
          </div>

          <div className="form-grid">
            <label>
              Full name
              <input required value={person.fullName || ""} onChange={event => updatePerson(setter, index, "fullName", event.target.value)} />
            </label>
            <label>
              Age
              <input type="number" min="1" max="100" value={person.age || ""} onChange={event => updatePerson(setter, index, "age", event.target.value)} />
            </label>
            <label>
              Gender
              <select value={person.gender || ""} onChange={event => updatePerson(setter, index, "gender", event.target.value)}>
                <option value="">Select gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
              </select>
            </label>
            <label>
              Mobile number
              <input type="tel" value={person.mobileNumber || ""} onChange={event => updatePerson(setter, index, "mobileNumber", event.target.value)} />
            </label>
            <label className="wide">
              Role / position
              <select required value={person.role || ""} onChange={event => updatePerson(setter, index, "role", event.target.value)}>
                <option value="">Select {type.toLowerCase()} role</option>
                {roles.map(role => <option key={role} value={role}>{role}</option>)}
              </select>
            </label>
          </div>
        </div>
      ))}

      <button type="button" className="button button-green" onClick={() => addPerson(setter)}>
        <Plus size={16} /> Add {type}
      </button>
    </>
  );

  const filteredRecords = records.filter(record => record.category === activeCategory);
  const selectedScout = participants.find(scout => String(scout._id) === String(selectedScoutId));

  if (loading) {
    return (
      <Shell>
        <main className="portal">
          <div className="profile-card">Loading school registration...</div>
        </main>
      </Shell>
    );
  }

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
          <span className="eyebrow dark">02 / SCOUTS</span>
          <h2>Scout information</h2>
          <label>
            Number of scouts
            <input type="number" min="0" max="200" value={participants.length} onChange={changeParticipantCount} />
          </label>

          {participants.map((person, index) => (
            <div className="participant-card" key={person._id || person.clientKey || index}>
              <div className="participant-heading">
                <h3>Scout {index + 1}</h3>
                <button type="button" className="delete-btn" onClick={() => removePerson(setParticipants, index, "Scout")}>
                  <Trash2 size={15} /> Remove
                </button>
              </div>
              <div className="form-grid">
                <label>
                  Full name
                  <input required value={person.fullName || ""} onChange={event => updatePerson(setParticipants, index, "fullName", event.target.value)} />
                </label>
                <label>
                  Age
                  <input type="number" min="1" max="100" required value={person.age || ""} onChange={event => updatePerson(setParticipants, index, "age", event.target.value)} />
                </label>
                <label>
                  Gender
                  <select required value={person.gender || ""} onChange={event => updatePerson(setParticipants, index, "gender", event.target.value)}>
                    <option value="">Select gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                </label>
                <label>
                  Mobile number
                  <input type="tel" value={person.mobileNumber || ""} onChange={event => updatePerson(setParticipants, index, "mobileNumber", event.target.value)} />
                </label>
                <label className="wide">
                  Scout rank / membership
                  <select required value={person.scoutRank || ""} onChange={event => updatePerson(setParticipants, index, "scoutRank", event.target.value)}>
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
                <p className="error">This participant will be flagged for admin review because this is a boys-only hike.</p>
              )}
            </div>
          ))}

          {renderPeople("Scout leaders", leaders, setLeaders, "Leader", [
            "Scout Leader", "Assistant Scout Leader", "Group Scout Leader", "Other"
          ])}
          {renderPeople("Guardians / accompanying adults", guardians, setGuardians, "Guardian", [
            "Parent / Guardian", "Teacher", "Scout Leader", "Other"
          ])}

          <div className="form-divider" />
          <span className="eyebrow dark">03 / SCOUT DEVELOPMENT</span>
          <h2>Observations &amp; Challenges</h2>
          <p>Select a registered scout and add their observations or challenges.</p>

          <div className="record-tabs">
            <button type="button" className={activeCategory === "Observation" ? "button button-green" : "button"} onClick={() => { setActiveCategory("Observation"); setMessage(""); setError(""); }}>
              <Eye size={17} /> Observation
            </button>
            <button type="button" className={activeCategory === "Challenge" ? "button button-green" : "button"} onClick={() => { setActiveCategory("Challenge"); setMessage(""); setError(""); }}>
              <Target size={17} /> Challenge
            </button>
          </div>

          <h3>Select a scout</h3>
          <div className="scout-hotbar">
            {participants.filter(scout => scout._id && scout.fullName?.trim()).map((scout, index) => (
              <button
                type="button"
                key={scout._id}
                className={`scout-hotbar-item ${String(selectedScoutId) === String(scout._id) ? "active" : ""}`}
                onClick={() => { setSelectedScoutId(scout._id); setMessage(""); setError(""); }}
              >
                <span>{String(index + 1).padStart(2, "0")}</span>
                <strong>{scout.fullName}</strong>
              </button>
            ))}
          </div>

          {participants.length === 0 && <p className="error">Add scouts to your school registration first.</p>}
          {participants.length > 0 && !participants.some(scout => scout._id) && (
            <p className="error">Save your school registration first to register your scouts in the database.</p>
          )}

          {selectedScout && (
            <div className="participant-card">
              <div className="participant-heading">
                <h3>{selectedScout.fullName}</h3>
                <span>{activeCategory}</span>
              </div>
              <div className="form-grid">
                <label className="wide">
                  {activeCategory} title
                  <input required maxLength="150" value={recordForm.title} onChange={event => setRecordForm(current => ({ ...current, title: event.target.value }))} placeholder={`Enter ${activeCategory.toLowerCase()} title`} />
                </label>
                <label className="wide">
                  Details
                  <textarea required maxLength="3000" rows="4" value={recordForm.description} onChange={event => setRecordForm(current => ({ ...current, description: event.target.value }))} placeholder="Enter the details..." />
                </label>
                <label>
                  Date
                  <input type="date" required value={recordForm.recordDate} onChange={event => setRecordForm(current => ({ ...current, recordDate: event.target.value }))} />
                </label>
              </div>
              <button type="button" className="button button-green" disabled={recordBusy} onClick={saveScoutRecord}>
                <Plus size={16} /> {recordBusy ? "Saving..." : `Save ${activeCategory}`}
              </button>
            </div>
          )}

          <div className="form-divider" />
          <div className="participant-heading">
            <h3>{activeCategory} records</h3>
            <span>{filteredRecords.length} records</span>
          </div>
          {filteredRecords.map(record => (
            <div className="participant-card" key={record._id}>
              <div className="participant-heading">
                <div><h3>{record.scoutName}</h3><strong>{record.title}</strong></div>
                <button type="button" className="delete-btn" onClick={() => deleteScoutRecord(record._id)}>
                  <Trash2 size={15} /> Delete
                </button>
              </div>
              <p>{record.description}</p>
              <small><CalendarDays size={13} /> {record.recordDate ? new Date(record.recordDate).toLocaleDateString() : ""}</small>
            </div>
          ))}
          {filteredRecords.length === 0 && <p>No {activeCategory.toLowerCase()} records yet.</p>}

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
              <div><strong>Supporting file</strong><small>JPG, PNG, WEBP or PDF · max 8 MB</small></div>
            </div>
            <label className="upload-button">
              {uploadBusy ? "Uploading..." : "Choose file"}
              <input type="file" accept=".jpg,.jpeg,.png,.webp,.pdf" disabled={uploadBusy} onChange={upload} />
            </label>
          </div>

          {message && <div className="success"><CheckCircle2 size={16} /> {message}</div>}
          {error && <div className="error" role="alert">{error}</div>}

          <button className="button button-green" disabled={busy}>
            {busy ? "Saving..." : "Save school registration"} <ArrowRight size={16} />
          </button>
        </form>
      </main>
    </Shell>
  );
}