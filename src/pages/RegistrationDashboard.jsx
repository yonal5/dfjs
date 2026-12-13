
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
  UserCheck,
  Users,
  FileText
} from "lucide-react";

import api from "../api";
import Shell from "../components/Shell";
import FormField from "../components/FormField";
import { emptySchoolProfile } from "../constants/schoolFields";

const MAX_SCOUTS = 8;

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
  role: "",
  scoutRank: ""
});

const prepareParticipants = participants =>
  participants.map(person => ({
    ...person,
    clientKey: person._id
      ? `saved-${person._id}`
      : person.clientKey || createClientKey()
  }));

const prepareLeaders = leaders =>
  leaders.map((person, index) => ({
    ...person,
    clientKey: person._id
      ? `saved-leader-${person._id}`
      : person.clientKey || `leader-${index}-${createClientKey()}`
  }));

const attachClientKeys = (original, saved) => {
  const used = new Set();

  return saved.map((savedPerson, savedIndex) => {
    let originalIndex = original.findIndex((person, index) =>
      !used.has(index) &&
      person._id &&
      String(person._id) === String(savedPerson._id)
    );

    if (originalIndex === -1) {
      originalIndex = original.findIndex((person, index) =>
        !used.has(index) &&
        person.fullName?.trim() === savedPerson.fullName?.trim() &&
        Number(person.age) === Number(savedPerson.age) &&
        person.gender === savedPerson.gender &&
        (person.mobileNumber || "") === (savedPerson.mobileNumber || "") &&
        (person.scoutRank || "") === (savedPerson.scoutRank || "")
      );
    }

    if (originalIndex !== -1) used.add(originalIndex);

    return {
      ...savedPerson,
      clientKey: originalIndex !== -1
        ? original[originalIndex].clientKey
        : `saved-${savedPerson._id || savedIndex}`
    };
  });
};

const getRecordParticipantId = record =>
  record.participant?._id || record.participant;

const getAssignmentStorageKey = profileId =>
  `scout-development-assignments-${profileId || "school"}`;

// APPLICATION DOCUMENTS COMPONENT
function ApplicationDocuments({ documents, onChange }) {
  const documentList = [
    {
      key: "birthCertificate",
      number: "01",
      title: "Birth Certificate",
      description: "A copy of the participant's birth certificate."
    },
    {
      key: "postalIdentity",
      number: "02",
      title: "Postal Identity Card / International Identity Document",
      description: "A copy of the participant's identity document."
    },
    {
      key: "parentsAcceptance",
      number: "03",
      title: "Parent's Acceptance Form",
      description: "The completed and signed parent or guardian acceptance form."
    },
    {
      key: "healthApplication",
      number: "04",
      title: "Health Application Form",
      description: "The completed health information and application form."
    }
  ];

  const completed = documentList.filter(
    document => Boolean(documents?.[document.key])
  ).length;

  const percentage = (completed / documentList.length) * 100;

  return (
    <section className="space-y-4">

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-scout-border bg-scout-surface p-4 sm:p-5 [&_h3]:font-bold [&_p]:mt-1 [&_p]:text-sm [&_p]:text-scout-muted">
        <div className="min-w-0 flex-1">
          <h3>Document submission progress</h3>
          <p>
            {completed === 4
              ? "All required documents have been marked as submitted."
              : `${completed} of 4 required documents completed.`}
          </p>

          <div className="mt-4 h-2 overflow-hidden rounded-full bg-gray-200">
            <div
              className="h-full rounded-full bg-green-700 transition-all"
              style={{ width: `${percentage}%` }}
            />
          </div>
        </div>

        <div className="grid min-h-16 min-w-16 shrink-0 place-content-center justify-items-center rounded-xl bg-scout-primary p-3 text-white [&_strong]:text-xl [&_span]:text-[10px]">
          <strong>{completed}/4</strong>
          <span>COMPLETE</span>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {documentList.map(document => {
          const isComplete = Boolean(documents?.[document.key]);

          return (
            <label
              key={document.key}
              className={`flex min-h-48 min-w-0 cursor-pointer flex-col gap-3 rounded-xl border p-5 transition-colors [&>h3]:font-bold [&>p]:text-sm [&>p]:leading-relaxed [&>p]:text-scout-muted ${isComplete ? "border-green-300 bg-green-50" : "border-scout-border bg-white hover:border-scout-golden"}`}
            >
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-bold tracking-widest text-scout-brown">
                  DOC / {document.number}
                </span>

                <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-scout-surface text-scout-brown">
                  {isComplete
                    ? <CheckCircle2 size={22} />
                    : <FileText size={21} />}
                </div>
              </div>

              <h3>{document.title}</h3>
              <p>{document.description}</p>

              <div className="mt-auto flex items-center justify-between gap-3 border-t border-scout-border/50 pt-3">
                <span className="inline-flex items-center gap-2 text-xs font-semibold text-scout-brown">
                  <CheckCircle2 size={14} />
                  {isComplete ? "Submitted" : "Not submitted"}
                </span>

                <span className="relative inline-flex h-6 w-11 shrink-0 items-center">
                  <input
                    className="peer h-6 w-11 cursor-pointer appearance-none rounded-full outline-none"
                    type="checkbox"
                    checked={isComplete}
                    onChange={event =>
                      onChange(document.key, event.target.checked)
                    }
                    aria-label={`Mark ${document.title} as submitted`}
                  />
                  <span className="pointer-events-none absolute inset-0 rounded-full bg-gray-300 transition-colors peer-checked:bg-green-700 peer-focus-visible:ring-2 peer-focus-visible:ring-green-700 peer-focus-visible:ring-offset-2 after:absolute after:top-1 after:left-1 after:h-4 after:w-4 after:rounded-full after:bg-white after:shadow-sm after:transition-transform peer-checked:after:translate-x-5" />
                </span>
              </div>
            </label>
          );
        })}
      </div>

      {completed === 4 && (
        <div className="flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 p-4 text-sm font-semibold text-green-800">
          <CheckCircle2 size={19} />
          All four required documents are marked as submitted.
        </div>
      )}
    </section>
  );
}

export default function RegistrationDashboard() {
  const [profile, setProfile] = useState({
    ...emptySchoolProfile,
    applicationDocuments: { ...emptyDocuments }
  });

  const [profileId, setProfileId] = useState("");
  const [participants, setParticipants] = useState([]);
  const [leaders, setLeaders] = useState([]);
  const [guardians, setGuardians] = useState([]);
  const [records, setRecords] = useState([]);

  const [observationScouts, setObservationScouts] = useState([]);
  const [challengeScouts, setChallengeScouts] = useState([]);
  const [observationLeaders, setObservationLeaders] = useState([]);
  const [challengeLeaders, setChallengeLeaders] = useState([]);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);

  // LOAD DATA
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

        setProfileId(schoolId);

        setProfile({
          ...emptySchoolProfile,
          ...savedProfile,
          applicationDocuments: {
            ...emptyDocuments,
            ...(savedProfile.applicationDocuments || {})
          }
        });

        const loadedLeaders = prepareLeaders(savedProfile.leaders || []);
        const loadedParticipants = prepareParticipants(
          participantRes.data.participants || []
        );

        setLeaders(loadedLeaders);

        setGuardians(
          (savedProfile.guardians || []).map(person => ({
            ...person,
            clientKey: person._id
              ? `saved-guardian-${person._id}`
              : createClientKey()
          }))
        );

        setParticipants(loadedParticipants);
        setRecords(savedRecords);

        let stored = {};

        try {
          stored = JSON.parse(
            localStorage.getItem(getAssignmentStorageKey(schoolId)) || "{}"
          );
        } catch {
          stored = {};
        }

        const observationFromRecords = savedRecords
          .filter(record => record.category === "Observation")
          .map(record => {
            const id = getRecordParticipantId(record);
            return loadedParticipants.find(
              scout => String(scout._id) === String(id)
            )?.clientKey;
          })
          .filter(Boolean);

        const challengeFromRecords = savedRecords
          .filter(record => record.category === "Challenge")
          .map(record => {
            const id = getRecordParticipantId(record);
            return loadedParticipants.find(
              scout => String(scout._id) === String(id)
            )?.clientKey;
          })
          .filter(Boolean);

        const obsScouts = [
          ...new Set([
            ...(stored.observationScouts || stored.observation || []),
            ...observationFromRecords
          ])
        ];

        const chScouts = [
          ...new Set([
            ...(stored.challengeScouts || stored.challenge || []),
            ...challengeFromRecords
          ])
        ].filter(key => !obsScouts.includes(key));

        const obsLeaders = [
          ...new Set(stored.observationLeaders || [])
        ];

        const chLeaders = [
          ...new Set(stored.challengeLeaders || [])
        ].filter(key => !obsLeaders.includes(key));

        setObservationScouts(obsScouts);
        setChallengeScouts(chScouts);
        setObservationLeaders(obsLeaders);
        setChallengeLeaders(chLeaders);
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

  // SAVE ASSIGNMENTS IN THIS BROWSER
  const persistAssignments = (
    obsScouts,
    chScouts,
    obsLeaders,
    chLeaders
  ) => {
    try {
      localStorage.setItem(
        getAssignmentStorageKey(profileId),
        JSON.stringify({
          observationScouts: obsScouts,
          challengeScouts: chScouts,
          observationLeaders: obsLeaders,
          challengeLeaders: chLeaders
        })
      );
    } catch {
      console.warn("Could not save assignments.");
    }
  };

  const change = event => {
    const { name, value } = event.target;
    setProfile(current => ({ ...current, [name]: value }));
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

  const removePerson = (setter, index, type) => {
    if (!window.confirm(`Remove this ${type.toLowerCase()}?`)) return;

    setter(current => current.filter((_, i) => i !== index));
  };

  // SCOUTS
  const addScout = () => {
    setMessage("");
    setError("");

    if (participants.length >= MAX_SCOUTS) {
      setError("You can register only 8 scouts.");
      return;
    }

    setParticipants(current => [...current, emptyPerson()]);
  };

  const removeScout = index => {
    const scout = participants[index];
    if (!scout) return;

    if (
      scout._id &&
      records.some(record =>
        String(getRecordParticipantId(record)) === String(scout._id)
      )
    ) {
      setError(
        `${scout.fullName} has a saved record. Delete that record first.`
      );
      return;
    }

    if (!window.confirm(`Remove ${scout.fullName || "this scout"}?`)) return;

    const obs = observationScouts.filter(key => key !== scout.clientKey);
    const ch = challengeScouts.filter(key => key !== scout.clientKey);

    setObservationScouts(obs);
    setChallengeScouts(ch);
    persistAssignments(obs, ch, observationLeaders, challengeLeaders);

    setParticipants(current => current.filter((_, i) => i !== index));
  };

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

    return incomplete.length
      ? `Please complete all scout information. ${incomplete.length} scout(s) are incomplete.`
      : "";
  };

  // RECORD CATEGORY LOOKUP FOR SCOUTS
  const getScoutCategoryFromRecords = (scout, category) => {
    if (!scout?._id) return false;

    return records.some(record =>
      String(getRecordParticipantId(record)) === String(scout._id) &&
      record.category === category
    );
  };

  const getScoutCategory = scout => {
    if (!scout) return "";

    if (getScoutCategoryFromRecords(scout, "Observation")) {
      return "Observation";
    }

    if (getScoutCategoryFromRecords(scout, "Challenge")) {
      return "Challenge";
    }

    if (observationScouts.includes(scout.clientKey)) return "Observation";
    if (challengeScouts.includes(scout.clientKey)) return "Challenge";

    return "";
  };

  const getLeaderCategory = leader => {
    if (observationLeaders.includes(leader.clientKey)) return "Observation";
    if (challengeLeaders.includes(leader.clientKey)) return "Challenge";
    return "";
  };

  // ASSIGN A SCOUT OR LEADER
  const addAssignment = (person, category, type) => {
    setMessage("");
    setError("");

    if (!person?.fullName?.trim()) {
      setError(`Please enter the ${type.toLowerCase()}'s name first.`);
      return;
    }

    const isLeader = type === "Leader";
    const currentCategory = isLeader
      ? getLeaderCategory(person)
      : getScoutCategory(person);

    if (currentCategory === category) {
      setMessage(`${person.fullName} is already in ${category}.`);
      return;
    }

    if (currentCategory && currentCategory !== category) {
      setError(
        `${person.fullName} is already assigned to ${currentCategory}. A person cannot belong to both categories.`
      );
      return;
    }

    let obsScouts = [...observationScouts];
    let chScouts = [...challengeScouts];
    let obsLeaders = [...observationLeaders];
    let chLeaders = [...challengeLeaders];

    if (isLeader) {
      if (category === "Observation") {
        obsLeaders.push(person.clientKey);
        setObservationLeaders(obsLeaders);
      } else {
        chLeaders.push(person.clientKey);
        setChallengeLeaders(chLeaders);
      }
    } else {
      if (category === "Observation") {
        obsScouts.push(person.clientKey);
        setObservationScouts(obsScouts);
      } else {
        chScouts.push(person.clientKey);
        setChallengeScouts(chScouts);
      }
    }

    persistAssignments(obsScouts, chScouts, obsLeaders, chLeaders);
    setMessage(`${person.fullName} added to ${category}.`);
  };

  // REMOVE ASSIGNMENT
  const removeAssignment = (person, category, type) => {
    if (!person) return;

    if (type === "Scout" && getScoutCategoryFromRecords(person, category)) {
      setError(`Delete ${person.fullName}'s saved ${category} record first.`);
      return;
    }

    if (!window.confirm(`Remove ${person.fullName} from ${category}?`)) return;

    let obsScouts = [...observationScouts];
    let chScouts = [...challengeScouts];
    let obsLeaders = [...observationLeaders];
    let chLeaders = [...challengeLeaders];

    if (type === "Leader") {
      if (category === "Observation") {
        obsLeaders = obsLeaders.filter(key => key !== person.clientKey);
        setObservationLeaders(obsLeaders);
      } else {
        chLeaders = chLeaders.filter(key => key !== person.clientKey);
        setChallengeLeaders(chLeaders);
      }
    } else {
      if (category === "Observation") {
        obsScouts = obsScouts.filter(key => key !== person.clientKey);
        setObservationScouts(obsScouts);
      } else {
        chScouts = chScouts.filter(key => key !== person.clientKey);
        setChallengeScouts(chScouts);
      }
    }

    persistAssignments(obsScouts, chScouts, obsLeaders, chLeaders);
    setMessage(`${person.fullName} removed from ${category}.`);
    setError("");
  };

  // SAVE PROFILE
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

  // SAVE SCOUTS AND PRESERVE THEIR ASSIGNMENTS
  const syncScouts = async () => {
    const original = participants;

    const result = await api.put("/participants/sync", {
      participants: original
    });

    const saved = attachClientKeys(
      original,
      result.data.participants || []
    );

    const remap = keys => keys.map(oldKey => {
      const oldPerson = original.find(p => p.clientKey === oldKey);
      if (!oldPerson) return oldKey;

      const newPerson = saved.find(p =>
        oldPerson._id &&
        p._id &&
        String(p._id) === String(oldPerson._id)
      ) || saved.find(p => p.clientKey === oldKey);

      return newPerson?.clientKey || oldKey;
    });

    const obs = remap(observationScouts);
    const ch = remap(challengeScouts);

    setObservationScouts(obs);
    setChallengeScouts(ch);
    setParticipants(saved);

    persistAssignments(obs, ch, observationLeaders, challengeLeaders);
  };

  const save = async event => {
    event.preventDefault();
    setMessage("");
    setError("");

    const validationError = validateScouts();

    if (validationError) {
      setError(validationError);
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

  // UPLOAD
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
      setError(err.response?.data?.message || "Upload failed.");
    } finally {
      event.target.value = "";
    }
  };

  // DELETE RECORD
  const deleteScoutRecord = async id => {
    if (!window.confirm("Delete this record?")) return;

    setMessage("");
    setError("");

    try {
      await api.delete(`/scout-records/${id}`);

      const nextRecords = records.filter(record => record._id !== id);
      setRecords(nextRecords);

      const deletedRecord = records.find(record => record._id === id);
      const scoutId = deletedRecord
        ? getRecordParticipantId(deletedRecord)
        : null;

      const scout = participants.find(person =>
        person._id && String(person._id) === String(scoutId)
      );

      if (scout && deletedRecord) {
        const stillHasRecord = nextRecords.some(record =>
          String(getRecordParticipantId(record)) === String(scoutId) &&
          record.category === deletedRecord.category
        );

        if (!stillHasRecord) {
          const obs = deletedRecord.category === "Observation"
            ? observationScouts.filter(key => key !== scout.clientKey)
            : observationScouts;

          const ch = deletedRecord.category === "Challenge"
            ? challengeScouts.filter(key => key !== scout.clientKey)
            : challengeScouts;

          setObservationScouts(obs);
          setChallengeScouts(ch);
          persistAssignments(obs, ch, observationLeaders, challengeLeaders);
        }
      }

      setMessage("Record deleted successfully.");
    } catch (err) {
      setError(err.response?.data?.message || "Could not delete record.");
    }
  };

  // FORM FIELD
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

  // LEADERS AND GUARDIANS
  const renderPeople = (title, people, setter, type, roles) => (
    <>
      <div className="my-6 border-t border-scout-border" />

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 [&_h2]:font-serif [&_h2]:text-xl [&_h2]:font-bold [&_h3]:font-bold [&>span]:text-xs [&>span]:text-scout-muted [&_small]:block [&_small]:text-xs [&_small]:text-scout-muted">
        <h2>{title}</h2>
        <span>{people.length} registered</span>
      </div>

      {people.map((person, index) => (
        <div className="rounded-xl border border-scout-border bg-scout-surface/40 p-4 sm:p-5" key={person.clientKey}>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 [&_h2]:font-serif [&_h2]:text-xl [&_h2]:font-bold [&_h3]:font-bold [&>span]:text-xs [&>span]:text-scout-muted [&_small]:block [&_small]:text-xs [&_small]:text-scout-muted">
            <h3>{type} {index + 1}</h3>

            <button
              type="button"
              className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-xs font-bold text-red-700 hover:bg-red-100"
              onClick={() => removePerson(setter, index, type)}
            >
              <Trash2 size={15} />
              Remove
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 [&_label]:grid [&_label]:min-w-0 [&_label]:gap-2 [&_label]:text-sm [&_label]:font-semibold [&_label]:text-scout-brown [&_input]:w-full [&_input]:min-w-0 [&_input]:rounded-xl [&_input]:border [&_input]:border-scout-border [&_input]:bg-white [&_input]:p-3 [&_input]:font-normal [&_input]:text-scout-secondary [&_input]:outline-none [&_input:focus]:border-scout-accent [&_select]:w-full [&_select]:min-w-0 [&_select]:rounded-xl [&_select]:border [&_select]:border-scout-border [&_select]:bg-white [&_select]:p-3 [&_select]:font-normal [&_select]:text-scout-secondary [&_textarea]:w-full [&_textarea]:rounded-xl [&_textarea]:border [&_textarea]:border-scout-border [&_textarea]:p-3 [&_textarea]:font-normal">
            <label>
              Full name
              <input
                value={person.fullName || ""}
                onChange={e => updatePerson(setter, index, "fullName", e.target.value)}
              />
            </label>

            <label>
              Age
              <input
                type="number"
                value={person.age ?? ""}
                onChange={e => updatePerson(setter, index, "age", e.target.value)}
              />
            </label>

            <label>
              Gender
              <select
                value={person.gender || ""}
                onChange={e => updatePerson(setter, index, "gender", e.target.value)}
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
                onChange={e => updatePerson(setter, index, "mobileNumber", e.target.value)}
              />
            </label>

            <label className="sm:col-span-2">
              Role / position
              <select
                value={person.role || ""}
                onChange={e => updatePerson(setter, index, "role", e.target.value)}
              >
                <option value="">Select {type.toLowerCase()} role</option>
                {roles.map(role => (
                  <option key={role} value={role}>{role}</option>
                ))}
              </select>
            </label>
          </div>
        </div>
      ))}

      <button
        type="button"
        className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-scout-primary px-4 py-3 text-sm font-bold text-white transition-colors hover:bg-[#273426] disabled:cursor-not-allowed disabled:opacity-50 "
        onClick={() => addPerson(setter)}
      >
        <Plus size={16} />
        Add {type}
      </button>
    </>
  );

  // ASSIGNMENT CARD
  const renderAssignmentPanel = category => {
    const isObservation = category === "Observation";

    const scoutKeys = isObservation ? observationScouts : challengeScouts;
    const leaderKeys = isObservation ? observationLeaders : challengeLeaders;

    const assignedScouts = participants.filter(scout =>
      scoutKeys.includes(scout.clientKey) ||
      getScoutCategoryFromRecords(scout, category)
    );

    const assignedLeaders = leaders.filter(leader =>
      leaderKeys.includes(leader.clientKey)
    );

    const assignedCount = assignedScouts.length + assignedLeaders.length;

    const availableScouts = participants.filter(scout => {
      const current = getScoutCategory(scout);
      return !current || current === category;
    });

    const availableLeaders = leaders.filter(leader => {
      const current = getLeaderCategory(leader);
      return !current || current === category;
    });

    return (
      <section className={`min-w-0 overflow-hidden rounded-xl border border-t-4 ${isObservation ? "border-green-200 border-t-green-600 bg-green-50/40" : "border-amber-200 border-t-scout-golden bg-amber-50/40"}`}>
        <div className="flex flex-wrap items-center gap-3 p-4 [&_h3]:font-bold [&_small]:text-xs [&_small]:text-scout-muted">
          <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white text-scout-primary">
            {isObservation ? <Eye size={22} /> : <Target size={22} />}
          </div>

          <div>
            <h3>{category}</h3>
            <small>{assignedCount} people assigned</small>
          </div>

          <span className="ml-auto grid h-9 w-9 place-items-center rounded-full bg-white text-sm font-bold">{assignedCount}</span>
        </div>

        <div className="grid gap-3 border-y border-scout-border/60 p-4 sm:grid-cols-2 [&_label]:grid [&_label]:gap-2 [&_label]:text-xs [&_label]:font-semibold [&_select]:w-full [&_select]:min-w-0 [&_select]:rounded-lg [&_select]:border [&_select]:border-scout-border [&_select]:bg-white [&_select]:p-3">
          <label>
            <span>Add scout</span>
            <select
              value=""
              onChange={e => {
                const person = participants.find(p => p.clientKey === e.target.value);
                if (person) addAssignment(person, category, "Scout");
              }}
            >
              <option value="">Choose a scout...</option>
              {availableScouts.map((person, index) => (
                <option key={person.clientKey} value={person.clientKey}>
                  {person.fullName?.trim() || `Scout ${index + 1}`}
                </option>
              ))}
            </select>
          </label>

          <label>
            <span>Add leader</span>
            <select
              value=""
              onChange={e => {
                const person = leaders.find(p => p.clientKey === e.target.value);
                if (person) addAssignment(person, category, "Leader");
              }}
            >
              <option value="">Choose a leader...</option>
              {availableLeaders.map((person, index) => (
                <option key={person.clientKey} value={person.clientKey}>
                  {person.fullName?.trim() || `Leader ${index + 1}`}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="min-h-40 space-y-3 p-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-scout-brown">
            <Users size={16} />
            <strong>Assigned people</strong>
          </div>

          {assignedCount === 0 ? (
            <div className="grid min-h-32 justify-items-center content-center gap-2 rounded-xl border border-dashed border-scout-border p-4 text-center text-sm text-scout-muted [&_p]:font-semibold [&_small]:text-xs">
              <Users size={25} />
              <p>No one assigned yet</p>
              <small>Add scouts or leaders using the fields above.</small>
            </div>
          ) : (
            <div className="grid gap-3">
              {assignedScouts.map(person => {
                const saved = getScoutCategoryFromRecords(person, category);
                const initials = (person.fullName || "S")
                  .trim()
                  .split(/\s+/)
                  .slice(0, 2)
                  .map(word => word[0])
                  .join("")
                  .toUpperCase();

                return (
                  <div className="flex min-w-0 items-center gap-3 rounded-xl border border-scout-border/60 bg-white p-3" key={`scout-${person.clientKey}`}>
                    <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-scout-surface text-xs font-bold text-scout-brown">{initials}</div>

                    <div className="grid min-w-0 flex-1 break-words text-sm [&_span]:text-xs [&_span]:text-scout-muted">
                      <strong>{person.fullName}</strong>
                      <span>Scout</span>
                    </div>

                    {saved ? (
                      <span className="shrink-0 text-green-700" title="Has a saved record">
                        <CheckCircle2 size={17} />
                      </span>
                    ) : (
                      <button
                        type="button"
                        className="grid h-9 w-9 shrink-0 cursor-pointer place-items-center rounded-lg bg-red-50 text-red-700 hover:bg-red-100"
                        title="Remove assignment"
                        onClick={() => removeAssignment(person, category, "Scout")}
                      >
                        <Trash2 size={15} />
                      </button>
                    )}
                  </div>
                );
              })}

              {assignedLeaders.map(person => {
                const initials = (person.fullName || "L")
                  .trim()
                  .split(/\s+/)
                  .slice(0, 2)
                  .map(word => word[0])
                  .join("")
                  .toUpperCase();

                return (
                  <div className="flex min-w-0 items-center gap-3 rounded-xl border border-scout-border/60 bg-white p-3 " key={`leader-${person.clientKey}`}>
                    <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-scout-surface text-xs font-bold text-scout-brown">{initials}</div>

                    <div className="grid min-w-0 flex-1 break-words text-sm [&_span]:text-xs [&_span]:text-scout-muted">
                      <strong>{person.fullName}</strong>
                      <span>{person.role || "Leader"}</span>
                    </div>

                    <button
                      type="button"
                      className="grid h-9 w-9 shrink-0 cursor-pointer place-items-center rounded-lg bg-red-50 text-red-700 hover:bg-red-100"
                      title="Remove assignment"
                      onClick={() => removeAssignment(person, category, "Leader")}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    );
  };

  if (loading) {
    return (
      <Shell>
        <main className="mx-auto w-full max-w-6xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
          <div className="min-w-0 rounded-2xl border border-scout-border bg-white p-5 shadow-sm sm:p-6 space-y-5 [&>h2]:font-serif [&>h2]:text-2xl [&>h2]:font-bold [&>p]:text-sm [&>p]:leading-relaxed [&>p]:text-scout-muted">Loading school registration...</div>
        </main>
      </Shell>
    );
  }

  return (
    <Shell>
      <main className="mx-auto w-full max-w-6xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-5 rounded-2xl bg-scout-primary p-6 text-white sm:p-8 [&_h1]:my-3 [&_h1]:font-serif [&_h1]:text-3xl [&_h1]:font-bold [&_h1]:leading-tight sm:[&_h1]:text-5xl [&_em]:text-scout-accent [&_p]:text-sm [&_p]:text-white/70">
          <div>
            <span className="block text-xs font-bold uppercase tracking-widest text-scout-accent">SCHOOL REGISTRATION PORTAL</span>
            <h1>Your school,<br /><em>your adventure.</em></h1>
            <p>Complete your school's Scout Hike registration.</p>
          </div>

          <div className="hidden h-24 w-24 shrink-0 flex-col items-center justify-center gap-2 rounded-full border border-white/20 bg-white/5 text-center text-[10px] font-bold tracking-widest text-scout-accent sm:flex">
            <Compass size={28} />
            <span>SCHOOL<br />PROFILE</span>
          </div>
        </div>

        <form className="min-w-0 rounded-2xl border border-scout-border bg-white p-5 shadow-sm sm:p-6 space-y-5 [&>h2]:font-serif [&>h2]:text-2xl [&>h2]:font-bold [&>p]:text-sm [&>p]:leading-relaxed [&>p]:text-scout-muted" onSubmit={save}>
          <span className="block text-xs font-bold uppercase tracking-widest text-scout-brown ">01 / SCHOOL INFORMATION</span>
          <h2>School details</h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 [&_label]:grid [&_label]:min-w-0 [&_label]:gap-2 [&_label]:text-sm [&_label]:font-semibold [&_label]:text-scout-brown [&_input]:w-full [&_input]:min-w-0 [&_input]:rounded-xl [&_input]:border [&_input]:border-scout-border [&_input]:bg-white [&_input]:p-3 [&_input]:font-normal [&_input]:text-scout-secondary [&_input]:outline-none [&_input:focus]:border-scout-accent [&_select]:w-full [&_select]:min-w-0 [&_select]:rounded-xl [&_select]:border [&_select]:border-scout-border [&_select]:bg-white [&_select]:p-3 [&_select]:font-normal [&_select]:text-scout-secondary [&_textarea]:w-full [&_textarea]:rounded-xl [&_textarea]:border [&_textarea]:border-scout-border [&_textarea]:p-3 [&_textarea]:font-normal">
            {field("School name", "schoolName", { required: true })}
            {field("School telephone", "schoolPhone", { required: true })}
            {field("School address", "schoolAddress", { required: true, type: "textarea", wide: true })}
            {field("District", "district", { required: true })}
            {field("Scout troop / group", "scoutGroup")}
          </div>

          <div className="my-6 border-t border-scout-border" />
          <span className="block text-xs font-bold uppercase tracking-widest text-scout-brown ">02 / SCOUTS</span>

          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 [&_h2]:font-serif [&_h2]:text-xl [&_h2]:font-bold [&_h3]:font-bold [&>span]:text-xs [&>span]:text-scout-muted [&_small]:block [&_small]:text-xs [&_small]:text-scout-muted">
            <h2>Scout information</h2>
            <span>{participants.length}/{MAX_SCOUTS} scouts</span>
          </div>

          <p>Register exactly 8 scouts. Use Add Scout to add scouts.</p>

          {participants.map((person, index) => {
            const category = getScoutCategory(person);

            return (
              <div className="rounded-xl border border-scout-border bg-scout-surface/40 p-4 sm:p-5 border-l-4 border-l-scout-golden" key={person.clientKey}>
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3 [&_h2]:font-serif [&_h2]:text-xl [&_h2]:font-bold [&_h3]:font-bold [&>span]:text-xs [&>span]:text-scout-muted [&_small]:block [&_small]:text-xs [&_small]:text-scout-muted">
                  <div>
                    <h3>Scout {index + 1}</h3>
                    {category && (
                      <span className="mt-2 inline-flex items-center gap-2 rounded-full bg-scout-primary px-3 py-1 text-xs font-bold text-white">
                        <UserCheck size={14} />
                        {category}
                      </span>
                    )}
                  </div>

                  <button type="button" className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-xs font-bold text-red-700 hover:bg-red-100" onClick={() => removeScout(index)}>
                    <Trash2 size={15} /> Remove
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 [&_label]:grid [&_label]:min-w-0 [&_label]:gap-2 [&_label]:text-sm [&_label]:font-semibold [&_label]:text-scout-brown [&_input]:w-full [&_input]:min-w-0 [&_input]:rounded-xl [&_input]:border [&_input]:border-scout-border [&_input]:bg-white [&_input]:p-3 [&_input]:font-normal [&_input]:text-scout-secondary [&_input]:outline-none [&_input:focus]:border-scout-accent [&_select]:w-full [&_select]:min-w-0 [&_select]:rounded-xl [&_select]:border [&_select]:border-scout-border [&_select]:bg-white [&_select]:p-3 [&_select]:font-normal [&_select]:text-scout-secondary [&_textarea]:w-full [&_textarea]:rounded-xl [&_textarea]:border [&_textarea]:border-scout-border [&_textarea]:p-3 [&_textarea]:font-normal">
                  <label>
                    Full name
                    <input
                      required
                      value={person.fullName || ""}
                      onChange={e => updatePerson(setParticipants, index, "fullName", e.target.value)}
                    />
                  </label>

                  <label>
                    Age
                    <input
                      type="number"
                      required
                      value={person.age ?? ""}
                      onChange={e => updatePerson(setParticipants, index, "age", e.target.value)}
                    />
                  </label>

                  <label>
                    Gender
                    <select
                      required
                      value={person.gender || ""}
                      onChange={e => updatePerson(setParticipants, index, "gender", e.target.value)}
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
                      onChange={e => updatePerson(setParticipants, index, "mobileNumber", e.target.value)}
                    />
                  </label>

                  <label className="sm:col-span-2">
                    Scout rank / membership
                    <select
                      required
                      value={person.scoutRank || ""}
                      onChange={e => updatePerson(setParticipants, index, "scoutRank", e.target.value)}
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
                  <p className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
                    This participant will be flagged for admin review because this is a boys-only hike.
                  </p>
                )}
              </div>
            );
          })}

          <div className="rounded-xl border border-scout-border bg-scout-surface/40 p-4 sm:p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 [&_h2]:font-serif [&_h2]:text-xl [&_h2]:font-bold [&_h3]:font-bold [&>span]:text-xs [&>span]:text-scout-muted [&_small]:block [&_small]:text-xs [&_small]:text-scout-muted">
              <div>
                <h3>Add scouts</h3>
                <small>{participants.length} of {MAX_SCOUTS} registered</small>
              </div>

              <button
                type="button"
                className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-scout-primary px-4 py-3 text-sm font-bold text-white transition-colors hover:bg-[#273426] disabled:cursor-not-allowed disabled:opacity-50 "
                disabled={participants.length >= MAX_SCOUTS}
                onClick={addScout}
              >
                <Plus size={16} /> Add Scout
              </button>
            </div>
          </div>

          {renderPeople("Scout leaders", leaders, setLeaders, "Leader", [
            "Scout Leader",
            "Assistant Scout Leader",
            "Group Scout Leader",
            "Other"
          ])}

          {renderPeople("Guardians / accompanying adults", guardians, setGuardians, "Guardian", [
            "Parent / Guardian",
            "Teacher",
            "Scout Leader",
            "Other"
          ])}

          <div className="my-6 border-t border-scout-border" />
          <span className="block text-xs font-bold uppercase tracking-widest text-scout-brown ">03 / SCOUT DEVELOPMENT</span>
          <h2>Observations & Challenges</h2>

          <p>
            Assign scouts and leaders to either category. Each person can
            belong to Observation or Challenge, but not both.
          </p>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {renderAssignmentPanel("Observation")}
            {renderAssignmentPanel("Challenge")}
          </div>

          {records.length > 0 && (
            <>
              <div className="my-6 border-t border-scout-border" />
              <h2>Saved records</h2>

              {records.map(record => (
                <div className="rounded-xl border border-scout-border bg-scout-surface/40 p-4 sm:p-5" key={record._id}>
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-3 [&_h2]:font-serif [&_h2]:text-xl [&_h2]:font-bold [&_h3]:font-bold [&>span]:text-xs [&>span]:text-scout-muted [&_small]:block [&_small]:text-xs [&_small]:text-scout-muted">
                    <div>
                      <h3>
                        {record.scoutName || record.participant?.fullName || "Unknown scout"}
                      </h3>
                      <strong>{record.title}</strong>
                      <small>{record.category}</small>
                    </div>

                    <button
                      type="button"
                      className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-xs font-bold text-red-700 hover:bg-red-100"
                      onClick={() => deleteScoutRecord(record._id)}
                    >
                      <Trash2 size={15} /> Delete
                    </button>
                  </div>

                  <small>
                    <CalendarDays size={13} />{" "}
                    {record.recordDate
                      ? new Date(record.recordDate).toLocaleDateString()
                      : ""}
                  </small>
                </div>
              ))}
            </>
          )}

          <div className="my-6 border-t border-scout-border" />

          <span className="block text-xs font-bold uppercase tracking-widest text-scout-brown ">04 / APPLICATION DOCUMENTS</span>
          <h2>Required documents</h2>
          <p>
            Mark each document once the school has provided it.
            You can update these statuses before saving your registration.
          </p>

          <ApplicationDocuments
            documents={profile.applicationDocuments}
            onChange={(key, checked) =>
              setProfile(current => ({
                ...current,
                applicationDocuments: {
                  ...emptyDocuments,
                  ...(current.applicationDocuments || {}),
                  [key]: checked
                }
              }))
            }
          />

          <div className="my-6 border-t border-scout-border" />

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800" role="alert">
              {error}
            </div>
          )}

          {message && (
            <div className="flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 p-4 text-sm font-semibold text-green-800" role="status">
              <CheckCircle2 size={18} />
              {message}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-scout-primary p-5 text-white [&_h3]:text-lg [&_h3]:font-bold [&_p]:mt-1 [&_p]:text-sm [&_p]:text-white/75 [&_button]:!bg-scout-accent [&_button]:!text-scout-primary">
            <div>
              <h3>Ready to submit?</h3>
              <p>
                Review your school information and all 8 scouts
                before saving your registration.
              </p>
            </div>

            <button
              type="submit"
              className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-scout-primary px-4 py-3 text-sm font-bold text-white transition-colors hover:bg-[#273426] disabled:cursor-not-allowed disabled:opacity-50 "
              disabled={busy}
            >
              {busy ? (
                "Saving registration..."
              ) : (
                <>
                  <CheckCircle2 size={17} />
                  Register / Save Registration
                  <ArrowRight size={17} />
                </>
              )}
            </button>
          </div>
        </form>
      </main>
    </Shell>
  );
}
