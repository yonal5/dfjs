
import { useEffect, useState } from "react";
import {
  Compass,
  UploadCloud,
  CheckCircle2,
  ArrowRight,
  Plus,
  Trash2,
  Eye,
  Target,
  CalendarDays,
  UserCheck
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

const emptyRecordForm = () => ({
  title: "",
  description: "",
  recordDate: new Date().toISOString().slice(0, 10)
});

export default function SchoolPortal() {
  const [profile, setProfile] = useState(emptySchoolProfile);

  const [participants, setParticipants] = useState([]);
  const [leaders, setLeaders] = useState([]);
  const [guardians, setGuardians] = useState([]);

  // Observation and challenge state
  const [records, setRecords] = useState([]);
  const [activeCategory, setActiveCategory] = useState("Observation");
  const [selectedScoutId, setSelectedScoutId] = useState("");
  const [recordForm, setRecordForm] = useState(emptyRecordForm);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [busy, setBusy] = useState(false);
  const [recordBusy, setRecordBusy] = useState(false);
  const [loading, setLoading] = useState(true);

  // Load school information, scouts and records
  useEffect(() => {
    let mounted = true;

    const load = async () => {
      try {
        const [profileRes, participantRes, recordsRes] =
          await Promise.all([
            api.get("/profile/me"),
            api.get("/participants/me"),
            api.get("/scout-records/me")
          ]);

        if (!mounted) return;

        if (profileRes.data.profile) {
          const savedProfile = profileRes.data.profile;

          setProfile({
            ...emptySchoolProfile,
            ...savedProfile
          });

          setLeaders(savedProfile.leaders || []);
          setGuardians(savedProfile.guardians || []);
        }

        setParticipants(
          participantRes.data.participants || []
        );

        setRecords(recordsRes.data.records || []);
      } catch (err) {
        if (mounted) {
          setError(
            err.response?.data?.message ||
            "Could not load registration details."
          );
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

  // School profile fields
  const change = event => {
    const { name, value } = event.target;

    setProfile(current => ({
      ...current,
      [name]: value
    }));
  };

  // Update leader / guardian / scout information
  const updatePerson = (setter, index, name, value) => {
    setter(current =>
      current.map((person, i) =>
        i === index
          ? { ...person, [name]: value }
          : person
      )
    );
  };

  const addPerson = setter => {
    setter(current => [...current, emptyPerson()]);
  };

  const removePerson = (setter, index) => {
    if (!window.confirm("Remove this person's record?")) return;

    setter(current =>
      current.filter((_, i) => i !== index)
    );
  };

  // Change number of scouts
  const changeParticipantCount = event => {
    const count = Math.max(
      0,
      Math.min(200, Number(event.target.value) || 0)
    );

    if (count < participants.length) {
      if (!window.confirm(
        `Remove the last ${participants.length - count} scout records?`
      )) {
        return;
      }
    }

    setParticipants(current => {
      if (count < current.length) {
        return current.slice(0, count);
      }

      return [
        ...current,
        ...Array.from(
          { length: count - current.length },
          emptyPerson
        )
      ];
    });

    setSelectedScoutId("");
  };

  // Remove a scout
  const removeScout = index => {
    const scout = participants[index];

    const hasRecords = records.some(record => {
      const recordParticipant =
        record.participant?._id || record.participant;

      return (
        String(recordParticipant) === String(scout?._id)
      );
    });

    const warning = hasRecords
      ? "This scout has observation or challenge records. Removing this scout may affect the link to those records. Continue?"
      : "Remove this scout?";

    if (!window.confirm(warning)) return;

    setParticipants(current =>
      current.filter((_, i) => i !== index)
    );

    if (
      scout?._id &&
      String(selectedScoutId) === String(scout._id)
    ) {
      setSelectedScoutId("");
      setRecordForm(emptyRecordForm());
    }
  };

  // Select a scout directly from their information card
  const selectScout = scout => {
    if (!scout._id) {
      setError(
        "Please save your school registration first before selecting this scout."
      );
      return;
    }

    setSelectedScoutId(scout._id);
    setMessage("");
    setError("");
  };

  // Save school registration and scouts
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

      const participantRes = await api.put(
        "/participants/sync",
        { participants }
      );

      const savedParticipants =
        participantRes.data.participants || [];

      setParticipants(savedParticipants);

      // Keep selected scout valid after saving
      if (
        selectedScoutId &&
        !savedParticipants.some(
          scout => String(scout._id) === String(selectedScoutId)
        )
      ) {
        setSelectedScoutId("");
      }

      setMessage("Registration saved successfully!");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Could not save registration."
      );
    } finally {
      setBusy(false);
    }
  };

  // Upload supporting file
  const upload = async event => {
    const file = event.target.files?.[0];

    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);

    setMessage("");
    setError("");

    try {
      await api.post("/uploads", formData);

      setMessage("File uploaded successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Upload failed."
      );
    } finally {
      event.target.value = "";
    }
  };

  // Create observation or challenge
  const saveScoutRecord = async () => {
    setMessage("");
    setError("");

    if (!selectedScoutId) {
      setError("Please select a scout first.");
      return;
    }

    if (!recordForm.title.trim()) {
      setError("Please enter a title.");
      return;
    }

    if (!recordForm.description.trim()) {
      setError("Please enter the details.");
      return;
    }

    if (!recordForm.recordDate) {
      setError("Please select a date.");
      return;
    }

    setRecordBusy(true);

    try {
      const response = await api.post("/scout-records", {
        participantId: selectedScoutId,
        category: activeCategory,
        title: recordForm.title.trim(),
        description: recordForm.description.trim(),
        recordDate: recordForm.recordDate
      });

      setRecords(current => [
        response.data.record,
        ...current
      ]);

      setRecordForm(emptyRecordForm());

      setMessage(
        `${activeCategory} saved successfully!`
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Could not save scout record."
      );
    } finally {
      setRecordBusy(false);
    }
  };

  // Delete observation or challenge
  const deleteScoutRecord = async id => {
    if (!window.confirm("Delete this scout record?")) return;

    setMessage("");
    setError("");

    try {
      await api.delete(`/scout-records/${id}`);

      setRecords(current =>
        current.filter(record => record._id !== id)
      );

      setMessage("Record deleted successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Could not delete scout record."
      );
    }
  };

  // Reusable profile field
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

  // Reusable leaders and guardians section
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
                  updatePerson(
                    setter,
                    index,
                    "fullName",
                    e.target.value
                  )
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
                  updatePerson(
                    setter,
                    index,
                    "age",
                    e.target.value
                  )
                }
              />
            </label>

            <label>
              Gender
              <select
                required
                value={person.gender || ""}
                onChange={e =>
                  updatePerson(
                    setter,
                    index,
                    "gender",
                    e.target.value
                  )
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
                  updatePerson(
                    setter,
                    index,
                    "mobileNumber",
                    e.target.value
                  )
                }
              />
            </label>

            <label className="wide">
              Role / position
              <select
                required
                value={person.role || ""}
                onChange={e =>
                  updatePerson(
                    setter,
                    index,
                    "role",
                    e.target.value
                  )
                }
              >
                <option value="">
                  Select {type.toLowerCase()} role
                </option>

                {roles.map(role => (
                  <option key={role} value={role}>
                    {role}
                  </option>
                ))}
              </select>
            </label>
          </div>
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

  // Filter records by category
  const filteredRecords = records.filter(
    record => record.category === activeCategory
  );

  const selectedScout = participants.find(
    scout => String(scout._id) === String(selectedScoutId)
  );

  if (loading) {
    return (
      <Shell>
        <main className="portal">
          <div className="profile-card">
            Loading school registration...
          </div>
        </main>
      </Shell>
    );
  }

  return (
    <Shell>
      <main className="portal">

        {/* PORTAL HEADING */}
        <div className="portal-heading">
          <div>
            <span className="eyebrow dark">
              SCHOOL REGISTRATION PORTAL
            </span>

            <h1>
              Your school,<br />
              <em>your adventure.</em>
            </h1>

            <p>
              Complete your school's Scout Hike registration.
            </p>
          </div>

          <div className="portal-badge">
            <Compass size={28} />
            <span>
              SCHOOL<br />
              PROFILE
            </span>
          </div>
        </div>

        {/* SCHOOL REGISTRATION FORM */}
        <form className="profile-card" onSubmit={save}>

          <span className="eyebrow dark">
            01 / SCHOOL INFORMATION
          </span>

          <h2>School details</h2>

          <div className="form-grid">
            {field("School name", "schoolName", {
              required: true
            })}

            {field("School telephone", "schoolPhone", {
              required: true
            })}

            {field("School address", "schoolAddress", {
              required: true,
              type: "textarea",
              wide: true
            })}

            {field("District", "district", {
              required: true
            })}

            {field("Scout troop / group", "scoutGroup")}
          </div>

          {/* SCOUTS */}
          <div className="form-divider" />

          <span className="eyebrow dark">
            02 / SCOUTS
          </span>

          <h2>Scout information</h2>

          <p>
            Fill in each scout's details. You can select a scout
            directly from their information card below.
          </p>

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

          {participants.map((person, index) => {
            const isSelected =
              Boolean(person._id) &&
              String(selectedScoutId) === String(person._id);

            return (
              <div
                className={`participant-card scout-select-card ${
                  isSelected ? "selected" : ""
                }`}
                key={person._id || `new-scout-${index}`}
              >
                <div className="participant-heading">
                  <div>
                    <h3>Scout {index + 1}</h3>

                    {isSelected && (
                      <span className="scout-selected-label">
                        <UserCheck size={14} />
                        Selected for records
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    className="delete-btn"
                    onClick={() => removeScout(index)}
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
                        updatePerson(
                          setParticipants,
                          index,
                          "fullName",
                          e.target.value
                        )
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
                        updatePerson(
                          setParticipants,
                          index,
                          "age",
                          e.target.value
                        )
                      }
                    />
                  </label>

                  <label>
                    Gender

                    <select
                      required
                      value={person.gender || ""}
                      onChange={e =>
                        updatePerson(
                          setParticipants,
                          index,
                          "gender",
                          e.target.value
                        )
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
                        updatePerson(
                          setParticipants,
                          index,
                          "mobileNumber",
                          e.target.value
                        )
                      }
                    />
                  </label>

                  <label className="wide">
                    Scout rank / membership

                    <select
                      required
                      value={
                        person.scoutRank ||
                        person.role ||
                        ""
                      }
                      onChange={e =>
                        updatePerson(
                          setParticipants,
                          index,
                          "scoutRank",
                          e.target.value
                        )
                      }
                    >
                      <option value="">
                        Select membership
                      </option>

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
                    This participant will be flagged for admin review
                    because this is a boys-only hike.
                  </p>
                )}

                {/* SELECT SCOUT FROM THIS SAME INFORMATION CARD */}
                <div className="scout-select-action">
                  <button
                    type="button"
                    className={
                      isSelected
                        ? "button button-green"
                        : "button"
                    }
                    disabled={!person._id}
                    aria-pressed={isSelected}
                    onClick={() => selectScout(person)}
                  >
                    <UserCheck size={17} />

                    {isSelected
                      ? "Scout selected"
                      : "Select this scout"}
                  </button>

                  {!person._id && (
                    <small>
                      Save your school registration first to select this scout.
                    </small>
                  )}
                </div>
              </div>
            );
          })}

          {/* LEADERS */}
          {renderPeople(
            "Scout leaders",
            leaders,
            setLeaders,
            "Leader",
            [
              "Scout Leader",
              "Assistant Scout Leader",
              "Group Scout Leader",
              "Other"
            ]
          )}

          {/* GUARDIANS */}
          {renderPeople(
            "Guardians / accompanying adults",
            guardians,
            setGuardians,
            "Guardian",
            [
              "Parent / Guardian",
              "Teacher",
              "Scout Leader",
              "Other"
            ]
          )}

          {/* OBSERVATIONS AND CHALLENGES */}
          <div className="form-divider" />

          <span className="eyebrow dark">
            03 / SCOUT DEVELOPMENT
          </span>

          <h2>Observations & Challenges</h2>

          <p>
            Select a scout using their information card above.
            Then add an observation or challenge for that scout.
          </p>

          <div className="record-tabs">
            <button
              type="button"
              className={
                activeCategory === "Observation"
                  ? "button button-green"
                  : "button"
              }
              onClick={() => {
                setActiveCategory("Observation");
                setMessage("");
                setError("");
              }}
            >
              <Eye size={17} />
              Observation
            </button>

            <button
              type="button"
              className={
                activeCategory === "Challenge"
                  ? "button button-green"
                  : "button"
              }
              onClick={() => {
                setActiveCategory("Challenge");
                setMessage("");
                setError("");
              }}
            >
              <Target size={17} />
              Challenge
            </button>
          </div>

          {/* SELECTED SCOUT RECORD FORM */}
          {selectedScout ? (
            <div className="participant-card selected-scout-record">
              <div className="participant-heading">
                <div>
                  <span className="eyebrow dark">
                    SELECTED SCOUT
                  </span>

                  <h3>{selectedScout.fullName}</h3>

                  <small>
                    {selectedScout.scoutRank || "Scout"}
                    {" · "}
                    {activeCategory}
                  </small>
                </div>

                <UserCheck size={24} />
              </div>

              <div className="form-grid">
                <label className="wide">
                  {activeCategory} title

                  <input
                    required
                    maxLength="150"
                    value={recordForm.title}
                    onChange={e =>
                      setRecordForm(current => ({
                        ...current,
                        title: e.target.value
                      }))
                    }
                    placeholder={`Enter ${activeCategory.toLowerCase()} title`}
                  />
                </label>

                <label className="wide">
                  Details

                  <textarea
                    required
                    maxLength="3000"
                    rows="4"
                    value={recordForm.description}
                    onChange={e =>
                      setRecordForm(current => ({
                        ...current,
                        description: e.target.value
                      }))
                    }
                    placeholder="Enter the details..."
                  />
                </label>

                <label>
                  Date

                  <input
                    type="date"
                    required
                    value={recordForm.recordDate}
                    onChange={e =>
                      setRecordForm(current => ({
                        ...current,
                        recordDate: e.target.value
                      }))
                    }
                  />
                </label>
              </div>

              <button
                type="button"
                className="button button-green"
                disabled={recordBusy}
                onClick={saveScoutRecord}
              >
                <Plus size={16} />

                {recordBusy
                  ? "Saving..."
                  : `Save ${activeCategory}`}
              </button>
            </div>
          ) : (
            <div className="participant-card scout-selection-empty">
              <UserCheck size={30} />

              <h3>No scout selected</h3>

              <p>
                Go to the Scout Information section above and
                click "Select this scout" inside the scout's card.
              </p>

              {participants.some(scout => !scout._id) && (
                <p className="error">
                  Some scouts have not been saved yet.
                  Save your school registration first.
                </p>
              )}
            </div>
          )}

          {/* SAVED RECORDS */}
          <div className="form-divider" />

          <div className="participant-heading">
            <h3>{activeCategory} records</h3>

            <span>
              {filteredRecords.length} records
            </span>
          </div>

          {filteredRecords.map(record => (
            <div
              className="participant-card"
              key={record._id}
            >
              <div className="participant-heading">
                <div>
                  <h3>
                    {record.participant?.fullName ||
                      record.scoutName}
                  </h3>

                  <strong>{record.title}</strong>
                </div>

                <button
                  type="button"
                  className="delete-btn"
                  onClick={() => deleteScoutRecord(record._id)}
                >
                  <Trash2 size={15} />
                  Delete
                </button>
              </div>

              <p>{record.description}</p>

              <small>
                <CalendarDays size={13} />
                {" "}
                {record.recordDate
                  ? new Date(record.recordDate).toLocaleDateString()
                  : ""}
              </small>
            </div>
          ))}

          {filteredRecords.length === 0 && (
            <p>
              No {activeCategory.toLowerCase()} records yet.
            </p>
          )}

          {/* MAIN CONTACT */}
          <div className="form-divider" />

          <span className="eyebrow dark">
            04 / MAIN CONTACT
          </span>

          <h2>Contact details</h2>

          <div className="form-grid">
            {field(
              "Contact person's full name",
              "contactPersonName",
              { required: true }
            )}

            {field(
              "Contact number",
              "contactPersonPhone",
              { required: true }
            )}

            {field(
              "Position at school",
              "contactPersonPosition",
              { wide: true }
            )}

            {field(
              "Additional information",
              "notes",
              {
                type: "textarea",
                wide: true
              }
            )}
          </div>

          {/* UPLOAD */}
          <div className="upload-row">
            <div>
              <UploadCloud size={22} />

              <div>
                <strong>Supporting file</strong>
                <small>
                  JPG, PNG, WEBP or PDF · max 8 MB
                </small>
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

          {/* MESSAGES */}
          {message && (
            <div className="success">
              <CheckCircle2 size={16} />
              {message}
            </div>
          )}

          {error && (
            <div className="error">
              {error}
            </div>
          )}

          {/* SAVE REGISTRATION */}
          <button
            type="submit"
            className="button button-green"
            disabled={busy}
          >
            {busy
              ? "Saving..."
              : "Save school registration"}

            <ArrowRight size={16} />
          </button>

        </form>
      </main>
    </Shell>
  );
}
