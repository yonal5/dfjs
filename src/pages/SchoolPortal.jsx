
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

const MAX_SCOUTS = 8;

const createClientKey = () =>
  `person-${Date.now()}-${Math.random().toString(36).slice(2)}`;

const emptyPerson = () => ({
  clientKey: createClientKey(),
  fullName: "",
  age: "",
  gender: "",
  mobileNumber: "",
  role: "",
  scoutRank: ""
});

const emptyRecordForm = () => ({
  title: "",
  description: "",
  recordDate: new Date().toISOString().slice(0, 10)
});

const emptyDocuments = {
  postalIdentity: false,
  parentsAcceptance: false,
  healthApplication: false
};

const prepareParticipants = participants =>
  participants.map(person => ({
    ...person,
    clientKey: person._id
      ? `saved-${person._id}`
      : person.clientKey || createClientKey()
  }));

const attachClientKeys = (original, saved) => {
  const used = new Set();

  return saved.map((savedScout, savedIndex) => {
    let originalIndex = original.findIndex((person, index) =>
      !used.has(index) &&
      person._id &&
      String(person._id) === String(savedScout._id)
    );

    if (originalIndex === -1) {
      originalIndex = original.findIndex((person, index) =>
        !used.has(index) &&
        person.fullName?.trim() === savedScout.fullName?.trim() &&
        Number(person.age) === Number(savedScout.age) &&
        person.gender === savedScout.gender &&
        (person.mobileNumber || "") ===
          (savedScout.mobileNumber || "") &&
        (person.scoutRank || "") ===
          (savedScout.scoutRank || "")
      );
    }

    if (originalIndex !== -1) {
      used.add(originalIndex);
    }

    return {
      ...savedScout,
      clientKey:
        originalIndex !== -1
          ? original[originalIndex].clientKey
          : `saved-${savedScout._id || savedIndex}`
    };
  });
};

const getRecordParticipantId = record =>
  record.participant?._id || record.participant;

export default function SchoolPortal() {
  const [profile, setProfile] = useState({
    ...emptySchoolProfile,
    applicationDocuments: { ...emptyDocuments }
  });

  const [participants, setParticipants] = useState([]);
  const [leaders, setLeaders] = useState([]);
  const [guardians, setGuardians] = useState([]);

  const [records, setRecords] = useState([]);

  const [activeCategory, setActiveCategory] = useState("");
  const [selectedPersonKey, setSelectedPersonKey] = useState("");

  const [recordForm, setRecordForm] = useState(emptyRecordForm);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [busy, setBusy] = useState(false);
  const [recordBusy, setRecordBusy] = useState(false);
  const [loading, setLoading] = useState(true);

  // Load school information, scouts and records.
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
            ...savedProfile,
            applicationDocuments: {
              ...emptyDocuments,
              ...(savedProfile.applicationDocuments || {})
            }
          });

          setLeaders(
            (savedProfile.leaders || []).map((person, index) => ({
              ...person,
              clientKey: person._id
                ? `saved-leader-${person._id}`
                : `leader-${index}-${Date.now()}-${Math.random()}`
            }))
          );

          setGuardians(
            (savedProfile.guardians || []).map(person => ({
              ...person,
              clientKey: person._id
                ? `saved-guardian-${person._id}`
                : createClientKey()
            }))
          );
        }

        setParticipants(
          prepareParticipants(
            participantRes.data.participants || []
          )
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

  // Selected scout lookup.
  const selectedScout = participants.find(
    scout => `Scout:${scout.clientKey}` === selectedPersonKey
  );

  // School profile fields.
  const change = event => {
    const { name, value } = event.target;

    setProfile(current => ({
      ...current,
      [name]: value
    }));
  };

  // Update person information.
  const updatePerson = (setter, index, name, value) => {
    setter(current =>
      current.map((person, i) =>
        i === index
          ? { ...person, [name]: value }
          : person
      )
    );
  };

  // Add leaders and guardians.
  const addPerson = setter => {
    setter(current => [...current, emptyPerson()]);
  };

  // Remove leaders and guardians.
  const removePerson = (setter, index, type) => {
    if (!window.confirm(`Remove this ${type.toLowerCase()}?`)) {
      return;
    }

    const person =
      (type === "Leader" ? leaders : guardians)[index];

    if (
      type === "Leader" &&
      selectedPersonKey === `Leader:${person?.clientKey}`
    ) {
      setSelectedPersonKey("");
      setActiveCategory("");
      setRecordForm(emptyRecordForm());
    }

    setter(current =>
      current.filter((_, i) => i !== index)
    );
  };

  // Add a scout.
  const addScout = () => {
    setMessage("");
    setError("");

    if (participants.length >= MAX_SCOUTS) {
      setError("You can register only 8 scouts.");
      return;
    }

    setParticipants(current => [
      ...current,
      emptyPerson()
    ]);
  };

  // Remove a scout.
  const removeScout = index => {
    const scout = participants[index];

    if (!scout) return;

    if (
      scout._id &&
      records.some(record =>
        String(getRecordParticipantId(record)) ===
        String(scout._id)
      )
    ) {
      setError(
        `${scout.fullName} already has an Observation or Challenge. Delete that record first.`
      );
      return;
    }

    if (!window.confirm(`Remove ${scout.fullName || "this scout"}?`)) {
      return;
    }

    if (
      selectedPersonKey === `Scout:${scout.clientKey}`
    ) {
      setSelectedPersonKey("");
      setActiveCategory("");
      setRecordForm(emptyRecordForm());
    }

    setParticipants(current =>
      current.filter((_, i) => i !== index)
    );

    setMessage("");
    setError("");
  };

  // Validate exactly 8 scouts.
  const validateScouts = () => {
    if (participants.length !== MAX_SCOUTS) {
      return `Exactly ${MAX_SCOUTS} scouts are required. Currently registered: ${participants.length}.`;
    }

    const incomplete = participants.filter(scout =>
      !scout.fullName?.trim() ||
      scout.age === "" ||
      scout.age === null ||
      scout.age === undefined ||
      !Number.isFinite(Number(scout.age)) ||
      !scout.gender ||
      !scout.scoutRank
    );

    if (incomplete.length) {
      return `Please complete all scout information. ${incomplete.length} scout(s) are incomplete.`;
    }

    return "";
  };

  // Find a scout's assigned category.
  const getScoutCategory = scout => {
    if (!scout._id) return "";

    const record = records.find(item =>
      String(getRecordParticipantId(item)) ===
      String(scout._id)
    );

    return record?.category || "";
  };

  // Select scout for Observation or Challenge.
  const selectScoutForCategory = (scout, category) => {
    if (!scout.fullName?.trim()) {
      setError("Enter the scout's name first.");
      return;
    }

    const assignedCategory = getScoutCategory(scout);

    if (
      assignedCategory &&
      assignedCategory !== category
    ) {
      setError(
        `${scout.fullName} is already assigned to ${assignedCategory}.`
      );
      return;
    }

    setSelectedPersonKey(`Scout:${scout.clientKey}`);
    setActiveCategory(category);
    setRecordForm(emptyRecordForm());

    setMessage("");
    setError("");
  };

  // Save school profile.
  const saveProfile = async () => {
    await api.put("/profile/me", {
      ...profile,
      participantCount: MAX_SCOUTS,
      leaderCount: leaders.length,
      otherAdultCount: guardians.length,
      leaders,
      guardians,
      applicationDocuments: {
        ...emptyDocuments,
        ...(profile.applicationDocuments || {})
      }
    });
  };

  // Save all 8 scouts.
  const syncScouts = async () => {
    const result = await api.put("/participants/sync", {
      participants
    });

    const savedParticipants = attachClientKeys(
      participants,
      result.data.participants || []
    );

    setParticipants(savedParticipants);

    return savedParticipants;
  };

  // Save school registration.
  const save = async event => {
    event.preventDefault();

    setMessage("");
    setError("");

    const scoutError = validateScouts();

    if (scoutError) {
      setError(scoutError);
      return;
    }

    // Preserve the existing requirement that every scout
    // must have an Observation or Challenge.
    const scoutsWithoutRecords = participants.filter(scout => {
      if (!scout._id) return true;

      return !records.some(record =>
        String(getRecordParticipantId(record)) ===
        String(scout._id)
      );
    });

    if (scoutsWithoutRecords.length) {
      setError(
        `Every scout must have at least one Observation or Challenge. Missing: ${scoutsWithoutRecords
          .map(scout => scout.fullName || "Unnamed scout")
          .join(", ")}`
      );
      return;
    }

    setBusy(true);

    try {
      await saveProfile();
      await syncScouts();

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

  // Upload supporting file.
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

  // Save Observation or Challenge for a scout.
  const saveScoutRecord = async () => {
    setMessage("");
    setError("");

    if (!selectedScout) {
      setError("Please select a scout first.");
      return;
    }

    if (!activeCategory) {
      setError("Please select Observation or Challenge.");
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

    const scoutError = validateScouts();

    if (scoutError) {
      setError(scoutError);
      return;
    }

    const assignedCategory = getScoutCategory(selectedScout);

    if (
      assignedCategory &&
      assignedCategory !== activeCategory
    ) {
      setError(
        `${selectedScout.fullName} is already assigned to ${assignedCategory}.`
      );
      return;
    }

    setRecordBusy(true);

    try {
      await saveProfile();

      const savedParticipants = await syncScouts();

      const savedScout = savedParticipants.find(
        scout => scout.clientKey === selectedScout.clientKey
      );

      if (!savedScout?._id) {
        throw new Error("Could not find the saved scout.");
      }

      const response = await api.post("/scout-records", {
        participantId: savedScout._id,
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
        `${activeCategory} saved successfully for ${savedScout.fullName}!`
      );

    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Could not save the record."
      );
    } finally {
      setRecordBusy(false);
    }
  };

  // Delete Observation or Challenge.
  const deleteScoutRecord = async id => {
    if (!window.confirm("Delete this record?")) return;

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
        "Could not delete record."
      );
    }
  };

  // Reusable profile field.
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

  // Reusable leaders and guardians section.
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
        <div
          className="participant-card"
          key={person.clientKey || index}
        >
          <div className="participant-heading">
            <h3>{type} {index + 1}</h3>

            <button
              type="button"
              className="delete-btn"
              onClick={() =>
                removePerson(setter, index, type)
              }
            >
              <Trash2 size={15} />
              Remove
            </button>
          </div>

          <div className="form-grid">
            <label>
              Full name

              <input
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
                value={person.age ?? ""}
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
        <Plus size={16} />
        Add {type}
      </button>
    </>
  );

  // Render all scouts in an Observation or Challenge panel.
  const renderScoutAssignments = category => {
    const assignedCount = records.filter(
      record => record.category === category
    ).length;

    return (
      <div className="participant-card">
        <div className="participant-heading">
          <h2>
            {category === "Observation" ? (
              <Eye size={20} />
            ) : (
              <Target size={20} />
            )}
            {" "}
            {category}
          </h2>

          <span>{assignedCount} assigned</span>
        </div>

        {participants.length === 0 && (
          <p>
            No scouts registered yet. Use Add Scout below.
          </p>
        )}

        {participants.map(scout => {
          const assignedCategory = getScoutCategory(scout);

          const belongsHere =
            assignedCategory === category;

          const belongsElsewhere =
            assignedCategory !== "" &&
            assignedCategory !== category;

          const disabled =
            !scout.fullName?.trim() ||
            belongsElsewhere;

          return (
            <div
              className="participant-heading scout-assignment-row"
              key={scout.clientKey}
            >
              <div>
                <strong>
                  {scout.fullName || "Unnamed scout"}
                </strong>

                <small>
                  Scout {participants.indexOf(scout) + 1}
                </small>
              </div>

              <button
                type="button"
                className={
                  belongsHere
                    ? "button button-green"
                    : "button"
                }
                disabled={disabled}
                onClick={() =>
                  selectScoutForCategory(scout, category)
                }
              >
                {belongsHere
                  ? "Assigned"
                  : belongsElsewhere
                    ? `In ${assignedCategory}`
                    : "Select scout"}
              </button>
            </div>
          );
        })}
      </div>
    );
  };

  const filteredRecords = records.filter(
    record =>
      !activeCategory ||
      record.category === activeCategory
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

        <form className="profile-card" onSubmit={save}>

          {/* SCHOOL INFORMATION */}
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

          {/* SCOUT INFORMATION */}
          <div className="form-divider" />

          <span className="eyebrow dark">
            02 / SCOUTS
          </span>

          <div className="participant-heading">
            <h2>Scout information</h2>
            <span>
              {participants.length}/{MAX_SCOUTS} scouts
            </span>
          </div>

          <p>
            Register exactly 8 scouts. You can add and remove
            scouts from the Scout Development section below.
          </p>

          {participants.map((person, index) => {
            const isSelected =
              selectedPersonKey === `Scout:${person.clientKey}`;

            return (
              <div
                className={`participant-card scout-select-card ${
                  isSelected ? "selected" : ""
                }`}
                key={person.clientKey}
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
                    <Trash2 size={15} />
                    Remove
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
                      required
                      value={person.age ?? ""}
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
                      value={person.scoutRank || ""}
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

          {/* OBSERVATION AND CHALLENGE */}
          <div className="form-divider" />

          <span className="eyebrow dark">
            03 / SCOUT DEVELOPMENT
          </span>

          <h2>Observations & Challenges</h2>

          <p>
            Each scout can be assigned to Observation or Challenge,
            but never both.
          </p>

          {renderScoutAssignments("Observation")}

          {renderScoutAssignments("Challenge")}

          {/* ADD SCOUT CONTROL IS HERE */}
          <div className="participant-card">
            <div className="participant-heading">
              <div>
                <h3>Add scouts</h3>
                <small>
                  {participants.length} of 8 registered
                </small>
              </div>

              <button
                type="button"
                className="button button-green"
                disabled={participants.length >= MAX_SCOUTS}
                onClick={addScout}
              >
                <Plus size={16} />
                Add Scout
              </button>
            </div>

            {participants.length >= MAX_SCOUTS && (
              <small>
                All 8 scout places are filled.
              </small>
            )}
          </div>

          {/* RECORD ENTRY */}
          {selectedScout && activeCategory && (
            <div className="participant-card selected-scout-record">
              <div className="participant-heading">
                <div>
                  <span className="eyebrow dark">
                    NEW {activeCategory.toUpperCase()}
                  </span>

                  <h3>{selectedScout.fullName}</h3>

                  <small>
                    Selected for {activeCategory}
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
          )}

          {!selectedScout && (
            <div className="participant-card scout-selection-empty">
              <UserCheck size={30} />

              <h3>Select a scout</h3>

              <p>
                Choose a scout from the Observation or Challenge
                section above to add their record.
              </p>
            </div>
          )}

          {/* SAVED RECORDS */}
          <div className="form-divider" />

          <div className="participant-heading">
            <h3>
              {activeCategory || "All"} records
            </h3>

            <span>{filteredRecords.length} records</span>
          </div>

          {filteredRecords.map(record => (
            <div
              className="participant-card"
              key={record._id}
            >
              <div className="participant-heading">
                <div>
                  <h3>
                    {record.scoutName ||
                      record.participant?.fullName ||
                      "Unknown scout"}
                  </h3>

                  <strong>{record.title}</strong>

                  <small>{record.category}</small>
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
              No {activeCategory
                ? activeCategory.toLowerCase()
                : ""} records yet.
            </p>
          )}

          {/* APPLICATION DOCUMENTS */}
          <div className="form-divider" />

          <span className="eyebrow dark">
            04 / APPLICATION DOCUMENTS
          </span>

          <h2>Required documents</h2>

          <p>
            Tick each document when the school has provided it.
          </p>

          <div className="participant-card">
            {[
              ["postalIdentity", "Postal identity document"],
              ["parentsAcceptance", "Parents' acceptance application paper"],
              ["healthApplication", "Health application paper"]
            ].map(([key, label]) => (
              <label
                key={key}
                className="document-check-row"
              >
                <input
                  type="checkbox"
                  checked={Boolean(
                    profile.applicationDocuments?.[key]
                  )}
                  onChange={e =>
                    setProfile(current => ({
                      ...current,
                      applicationDocuments: {
                        ...emptyDocuments,
                        ...(current.applicationDocuments || {}),
                        [key]: e.target.checked
                      }
                    }))
                  }
                />

                <span>{label}</span>
              </label>
            ))}
          </div>

          {/* MAIN CONTACT */}
          <div className="form-divider" />

          <span className="eyebrow dark">
            05 / MAIN CONTACT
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
