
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

const getAssignmentStorageKey = profileId =>
  `scout-development-assignments-${profileId || "school"}`;

export default function SchoolPortal() {
  const [profile, setProfile] = useState({
    ...emptySchoolProfile,
    applicationDocuments: { ...emptyDocuments }
  });

  const [profileId, setProfileId] = useState("");

  const [participants, setParticipants] = useState([]);
  const [leaders, setLeaders] = useState([]);
  const [guardians, setGuardians] = useState([]);
  const [records, setRecords] = useState([]);

  // Independent category selections.
  const [observationScouts, setObservationScouts] = useState([]);
  const [challengeScouts, setChallengeScouts] = useState([]);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);

  // Load school information, scouts, records and saved assignments.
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

        const savedProfile = profileRes.data.profile || {};
        const savedRecords = recordsRes.data.records || [];

        const schoolId = savedProfile._id || "school";
        const storageKey = getAssignmentStorageKey(schoolId);

        setProfileId(schoolId);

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

        const loadedParticipants = prepareParticipants(
          participantRes.data.participants || []
        );

        setParticipants(loadedParticipants);
        setRecords(savedRecords);

        // Restore category selections saved in this browser.
        let storedAssignments = {
          observation: [],
          challenge: []
        };

        try {
          const stored = localStorage.getItem(storageKey);

          if (stored) {
            storedAssignments = {
              ...storedAssignments,
              ...JSON.parse(stored)
            };
          }
        } catch {
          console.warn("Could not read saved scout assignments.");
        }

        // Existing server records also count as assignments.
        const observationFromRecords = savedRecords
          .filter(record => record.category === "Observation")
          .map(record => {
            const participantId = getRecordParticipantId(record);

            return loadedParticipants.find(
              scout => String(scout._id) === String(participantId)
            )?.clientKey;
          })
          .filter(Boolean);

        const challengeFromRecords = savedRecords
          .filter(record => record.category === "Challenge")
          .map(record => {
            const participantId = getRecordParticipantId(record);

            return loadedParticipants.find(
              scout => String(scout._id) === String(participantId)
            )?.clientKey;
          })
          .filter(Boolean);

        const savedObservation = [
          ...new Set([
            ...(storedAssignments.observation || []),
            ...observationFromRecords
          ])
        ];

        const savedChallenge = [
          ...new Set([
            ...(storedAssignments.challenge || []),
            ...challengeFromRecords
          ])
        ].filter(key => !savedObservation.includes(key));

        setObservationScouts(savedObservation);
        setChallengeScouts(savedChallenge);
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

  // Save category assignments in this browser.
  const persistAssignments = (
    observation,
    challenge
  ) => {
    try {
      localStorage.setItem(
        getAssignmentStorageKey(profileId),
        JSON.stringify({
          observation,
          challenge
        })
      );
    } catch {
      console.warn("Could not save scout assignments.");
    }
  };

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
        `${scout.fullName} already has a saved Observation or Challenge record. Delete that record first.`
      );
      return;
    }

    if (!window.confirm(`Remove ${scout.fullName || "this scout"}?`)) {
      return;
    }

    const nextObservation = observationScouts.filter(
      key => key !== scout.clientKey
    );

    const nextChallenge = challengeScouts.filter(
      key => key !== scout.clientKey
    );

    setObservationScouts(nextObservation);
    setChallengeScouts(nextChallenge);

    persistAssignments(nextObservation, nextChallenge);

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

  // Find a scout's existing saved category.
  const getScoutCategory = scout => {
    if (!scout) return "";

    if (
      records.some(record =>
        String(getRecordParticipantId(record)) ===
          String(scout._id) &&
        record.category === "Observation"
      )
    ) {
      return "Observation";
    }

    if (
      records.some(record =>
        String(getRecordParticipantId(record)) ===
          String(scout._id) &&
        record.category === "Challenge"
      )
    ) {
      return "Challenge";
    }

    if (observationScouts.includes(scout.clientKey)) {
      return "Observation";
    }

    if (challengeScouts.includes(scout.clientKey)) {
      return "Challenge";
    }

    return "";
  };

  // Add a scout to one category without affecting the other.
  const handleCategoryScoutChange = (event, category) => {
    const clientKey = event.target.value;

    setMessage("");
    setError("");

    if (!clientKey) return;

    const scout = participants.find(
      person => person.clientKey === clientKey
    );

    if (!scout) return;

    if (!scout.fullName?.trim()) {
      setError(
        "Please enter the scout's name in the Scouts section first."
      );
      return;
    }

    const assignedCategory = getScoutCategory(scout);

    if (assignedCategory && assignedCategory !== category) {
      setError(
        `${scout.fullName} is already assigned to ${assignedCategory}. A scout cannot belong to both categories.`
      );
      return;
    }

    if (assignedCategory === category) {
      setMessage(`${scout.fullName} is already in ${category}.`);
      return;
    }

    let nextObservation = [...observationScouts];
    let nextChallenge = [...challengeScouts];

    if (category === "Observation") {
      nextObservation = [...nextObservation, clientKey];
      setObservationScouts(nextObservation);
    } else {
      nextChallenge = [...nextChallenge, clientKey];
      setChallengeScouts(nextChallenge);
    }

    persistAssignments(nextObservation, nextChallenge);

    setMessage(`${scout.fullName} added to ${category}.`);
  };

  // Remove a scout from an unsaved category assignment.
  const removeScoutAssignment = (scout, category) => {
    if (!scout) return;

    // A saved server record must be deleted using its record button.
    const hasSavedRecord = records.some(record =>
      String(getRecordParticipantId(record)) ===
        String(scout._id) &&
      record.category === category
    );

    if (hasSavedRecord) {
      setError(
        `Delete ${scout.fullName}'s saved ${category} record first.`
      );
      return;
    }

    if (
      !window.confirm(
        `Remove ${scout.fullName} from ${category}?`
      )
    ) {
      return;
    }

    const nextObservation =
      category === "Observation"
        ? observationScouts.filter(key => key !== scout.clientKey)
        : observationScouts;

    const nextChallenge =
      category === "Challenge"
        ? challengeScouts.filter(key => key !== scout.clientKey)
        : challengeScouts;

    setObservationScouts(nextObservation);
    setChallengeScouts(nextChallenge);

    persistAssignments(nextObservation, nextChallenge);

    setMessage(`${scout.fullName} removed from ${category}.`);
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
    const originalParticipants = participants;

    const result = await api.put("/participants/sync", {
      participants: originalParticipants
    });

    const savedParticipants = attachClientKeys(
      originalParticipants,
      result.data.participants || []
    );

    // Update category keys if a new scout receives a database ID.
    const remapKeys = oldKeys =>
      oldKeys.map(oldKey => {
        const original = originalParticipants.find(
          scout => scout.clientKey === oldKey
        );

        if (!original) return oldKey;

        const saved = savedParticipants.find(
          scout =>
            scout._id &&
            original._id &&
            String(scout._id) === String(original._id)
        ) || savedParticipants.find(
          scout => scout.clientKey === oldKey
        );

        return saved?.clientKey || oldKey;
      });

    const nextObservation = remapKeys(observationScouts);
    const nextChallenge = remapKeys(challengeScouts);

    setObservationScouts(nextObservation);
    setChallengeScouts(nextChallenge);

    persistAssignments(nextObservation, nextChallenge);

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

  // Delete an existing Observation or Challenge record.
  const deleteScoutRecord = async id => {
    if (!window.confirm("Delete this record?")) return;

    setMessage("");
    setError("");

    try {
      await api.delete(`/scout-records/${id}`);

      const deletedRecord = records.find(
        record => record._id === id
      );

      const deletedScoutId = deletedRecord
        ? getRecordParticipantId(deletedRecord)
        : null;

      const deletedScout = participants.find(
        scout =>
          scout._id &&
          String(scout._id) === String(deletedScoutId)
      );

      const nextRecords = records.filter(
        record => record._id !== id
      );

      setRecords(nextRecords);

      // Remove the category assignment only if no other record
      // remains for that scout in the same category.
      if (deletedScout && deletedRecord) {
        const stillHasCategoryRecord = nextRecords.some(record =>
          String(getRecordParticipantId(record)) ===
            String(deletedScoutId) &&
          record.category === deletedRecord.category
        );

        if (!stillHasCategoryRecord) {
          const nextObservation =
            deletedRecord.category === "Observation"
              ? observationScouts.filter(
                  key => key !== deletedScout.clientKey
                )
              : observationScouts;

          const nextChallenge =
            deletedRecord.category === "Challenge"
              ? challengeScouts.filter(
                  key => key !== deletedScout.clientKey
                )
              : challengeScouts;

          setObservationScouts(nextObservation);
          setChallengeScouts(nextChallenge);

          persistAssignments(nextObservation, nextChallenge);
        }
      }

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

  // Observation / Challenge assignment panel.
  const renderScoutAssignments = category => {
    const isObservation = category === "Observation";

    const selectedKeys = isObservation
      ? observationScouts
      : challengeScouts;

    const otherKeys = isObservation
      ? challengeScouts
      : observationScouts;

    const assignedScouts = participants.filter(
      scout =>
        selectedKeys.includes(scout.clientKey) ||
        getScoutCategoryFromRecords(scout, category)
    );

    return (
      <div className="participant-card assignment-panel">
        <div className="assignment-panel-heading">
          <div className="assignment-icon">
            {isObservation ? (
              <Eye size={22} />
            ) : (
              <Target size={22} />
            )}
          </div>

          <div>
            <h3>{category}</h3>

            <small>
              {assignedScouts.length} scout(s) assigned
            </small>
          </div>
        </div>

        <label className="assignment-select-label">
          Add scout

          <select
            value=""
            onChange={event =>
              handleCategoryScoutChange(event, category)
            }
          >
            <option value="">
              Choose a scout...
            </option>

            {participants.map((scout, index) => {
              const savedCategory =
                getScoutCategoryFromRecords(scout, category);

              const otherSavedCategory =
                getScoutCategoryFromRecords(
                  scout,
                  isObservation ? "Challenge" : "Observation"
                );

              const selectedInThisCategory =
                selectedKeys.includes(scout.clientKey) ||
                savedCategory;

              const selectedInOtherCategory =
                otherKeys.includes(scout.clientKey) ||
                otherSavedCategory;

              const unavailable =
                selectedInThisCategory ||
                selectedInOtherCategory;

              let suffix = "";

              if (selectedInThisCategory) {
                suffix = ` — Already in ${category}`;
              } else if (selectedInOtherCategory) {
                suffix = ` — Already in ${isObservation ? "Challenge" : "Observation"}`;
              }

              return (
                <option
                  key={scout.clientKey}
                  value={scout.clientKey}
                  disabled={Boolean(unavailable)}
                >
                  {scout.fullName?.trim()
                    ? scout.fullName
                    : `Scout ${index + 1} (Name required)`}
                  {suffix}
                </option>
              );
            })}
          </select>
        </label>

        {assignedScouts.length > 0 && (
          <div className="assigned-scout-list">
            <strong>Assigned scouts</strong>

            {assignedScouts.map(scout => {
              const hasSavedRecord =
                getScoutCategoryFromRecords(scout, category);

              return (
                <div
                  className="assigned-scout-item"
                  key={scout.clientKey}
                >
                  <CheckCircle2 size={15} />

                  <span>{scout.fullName}</span>

                  {!hasSavedRecord && (
                    <button
                      type="button"
                      className="delete-btn"
                      onClick={() =>
                        removeScoutAssignment(scout, category)
                      }
                      title={`Remove from ${category}`}
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  // Check only server records, separately from browser selections.
  function getScoutCategoryFromRecords(scout, category) {
    if (!scout?._id) return false;

    return records.some(record =>
      String(getRecordParticipantId(record)) ===
        String(scout._id) &&
      record.category === category
    );
  }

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
            Register exactly 8 scouts. Use the Add Scout button
            below to add scouts and the Remove button to remove them.
          </p>

          {participants.map((person, index) => {
            const isObservation =
              observationScouts.includes(person.clientKey) ||
              getScoutCategoryFromRecords(person, "Observation");

            const isChallenge =
              challengeScouts.includes(person.clientKey) ||
              getScoutCategoryFromRecords(person, "Challenge");

            return (
              <div
                className="participant-card scout-select-card"
                key={person.clientKey}
              >
                <div className="participant-heading">
                  <div>
                    <h3>Scout {index + 1}</h3>

                    {(isObservation || isChallenge) && (
                      <span className="scout-selected-label">
                        <UserCheck size={14} />
                        {isObservation ? "Observation" : "Challenge"}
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

          {/* ADD SCOUT */}
          <div className="participant-card">
            <div className="participant-heading">
              <div>
                <h3>Add scouts</h3>

                <small>
                  {participants.length} of {MAX_SCOUTS} registered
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
            Add multiple scouts to either category. Each scout can
            belong to Observation or Challenge, but not both.
          </p>

          <div className="scout-development-grid">
            {renderScoutAssignments("Observation")}
            {renderScoutAssignments("Challenge")}
          </div>

          {/* EXISTING SAVED RECORDS */}
          {records.length > 0 && (
            <>
              <div className="form-divider" />

              <h2>Saved records</h2>

              {records.map(record => (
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

                  <small>
                    <CalendarDays size={13} />
                    {" "}
                    {record.recordDate
                      ? new Date(record.recordDate).toLocaleDateString()
                      : ""}
                  </small>
                </div>
              ))}
            </>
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
