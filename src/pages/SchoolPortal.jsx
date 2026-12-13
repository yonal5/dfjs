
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
      

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-[#f5f3eb] p-5 [&_h3]:font-bold [&_p]:mt-1 [&_p]:text-sm [&_p]:text-scout-muted">
        <div className="min-w-0 flex-1">
          <h3>Document submission progress</h3>
          <p>
            {completed === 4
              ? "All required documents have been marked as submitted."
              : `${completed} of 4 required documents completed.`}
          </p>

          <div className="mt-3 h-2 overflow-hidden rounded-full bg-gray-200">
            <div
              className="h-full rounded-full bg-[#718d5c] transition-all"
              style={{ width: `${percentage}%` }}
            />
          </div>
        </div>

        <div className="grid shrink-0 justify-items-center rounded-xl bg-[#20291f] p-4 text-white [&_strong]:text-2xl [&_span]:text-xs">
          <strong>{completed}/4</strong>
          <span>COMPLETE</span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {documentList.map(document => {
          const isComplete = Boolean(documents?.[document.key]);

          return (
            <label
              key={document.key}
              className={`flex min-h-48 cursor-pointer flex-col gap-3 rounded-xl border p-5 ${isComplete ? "border-green-300 bg-green-50" : "border-gray-200 bg-white"}`}
            >
              <div className="flex flex-wrap items-center justify-between gap-4">
                <span className="block text-xs font-bold uppercase tracking-widest text-[#92702d]">
                  DOC / {document.number}
                </span>

                <div className="rounded-lg bg-[#edf2e8] p-3 text-[#55734a]">
                  {isComplete
                    ? <CheckCircle2 size={22} />
                    : <FileText size={21} />}
                </div>
              </div>

              <h3>{document.title}</h3>
              <p>{document.description}</p>

              <div className="flex flex-wrap items-center justify-between gap-4 mt-auto border-t border-gray-200 pt-3">
                <span className="inline-flex items-center gap-1 rounded-full bg-[#edf2e8] px-3 py-1 text-xs font-semibold text-[#55734a]">
                  <CheckCircle2 size={14} />
                  {isComplete ? "Submitted" : "Not submitted"}
                </span>

                <span className="relative inline-flex items-center">
                  <input className="peer h-6 w-11 cursor-pointer appearance-none rounded-full focus-visible:ring-2 focus-visible:ring-green-700"
                    type="checkbox"
                    checked={isComplete}
                    onChange={event =>
                      onChange(document.key, event.target.checked)
                    }
                    aria-label={`Mark ${document.title} as submitted`}
                  />
                  <span className="pointer-events-none absolute inset-0 rounded-full bg-gray-300 peer-checked:bg-[#718d5c] after:absolute after:left-1 after:top-1 after:h-4 after:w-4 after:rounded-full after:bg-white after:transition-transform peer-checked:after:translate-x-5" />
                </span>
              </div>
            </label>
          );
        })}
      </div>

      {completed === 4 && (
        <div className="flex items-center gap-2 rounded-lg bg-green-50 p-4 text-green-800">
          <CheckCircle2 size={19} />
          All four required documents are marked as submitted.
        </div>
      )}
    </section>
  );
}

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
      <div className="my-6 border-t border-[#deded4]" />

      <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
        <h2>{title}</h2>
        <span>{people.length} registered</span>
      </div>

      {people.map((person, index) => (
        <div className="rounded-2xl border border-[#deded4] bg-white p-5 shadow-sm sm:p-7" key={person.clientKey}>
          <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
            <h3>{type} {index + 1}</h3>

            <button
              type="button"
              className="inline-flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-red-700 hover:bg-red-100"
              onClick={() => removePerson(setter, index, type)}
            >
              <Trash2 size={15} />
              Remove
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 [&_input]:w-full [&_input]:rounded-lg [&_input]:border [&_input]:border-gray-300 [&_input]:p-3 [&_textarea]:w-full [&_textarea]:rounded-lg [&_textarea]:border [&_textarea]:border-gray-300 [&_textarea]:p-3 [&_select]:w-full [&_select]:rounded-lg [&_select]:border [&_select]:border-gray-300 [&_select]:p-3 [&_label]:grid [&_label]:gap-2 [&_label]:text-sm [&_label]:font-semibold">
            <label>
              Full name
              <input className="w-full min-w-0 rounded-lg border border-[#deded4] bg-white px-3 py-3 text-sm font-normal outline-none focus:border-[#92702d]"
                value={person.fullName || ""}
                onChange={e => updatePerson(setter, index, "fullName", e.target.value)}
              />
            </label>

            <label>
              Age
              <input className="w-full min-w-0 rounded-lg border border-[#deded4] bg-white px-3 py-3 text-sm font-normal outline-none focus:border-[#92702d]"
                type="number"
                value={person.age ?? ""}
                onChange={e => updatePerson(setter, index, "age", e.target.value)}
              />
            </label>

            <label>
              Gender
              <select className="w-full min-w-0 rounded-lg border border-[#deded4] bg-white px-3 py-3 text-sm font-normal outline-none focus:border-[#92702d]"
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
              <input className="w-full min-w-0 rounded-lg border border-[#deded4] bg-white px-3 py-3 text-sm font-normal outline-none focus:border-[#92702d]"
                value={person.mobileNumber || ""}
                onChange={e => updatePerson(setter, index, "mobileNumber", e.target.value)}
              />
            </label>

            <label className="sm:col-span-2">
              Role / position
              <select className="w-full min-w-0 rounded-lg border border-[#deded4] bg-white px-3 py-3 text-sm font-normal outline-none focus:border-[#92702d]"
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
        className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#20291f] px-4 py-3 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-50"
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
      <section className={`min-w-0 rounded-xl border p-4 ${isObservation ? "border-green-200 bg-green-50" : "border-amber-200 bg-amber-50"}`}>
        <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
          <div className="rounded-lg bg-white p-3 text-[#55734a]">
            {isObservation ? <Eye size={22} /> : <Target size={22} />}
          </div>

          <div>
            <h3>{category}</h3>
            <small>{assignedCount} people assigned</small>
          </div>

          <span className="inline-flex items-center gap-1 rounded-full bg-[#edf2e8] px-3 py-1 text-xs font-semibold text-[#55734a]">{assignedCount}</span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label>
            <span>Add scout</span>
            <select className="w-full min-w-0 rounded-lg border border-[#deded4] bg-white px-3 py-3 text-sm font-normal outline-none focus:border-[#92702d]"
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
            <select className="w-full min-w-0 rounded-lg border border-[#deded4] bg-white px-3 py-3 text-sm font-normal outline-none focus:border-[#92702d]"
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

        <div className="mt-5 space-y-3">
          <div className="flex items-center gap-2 text-sm">
            <Users size={16} />
            <strong>Assigned people</strong>
          </div>

          {assignedCount === 0 ? (
            <div className="grid justify-items-center gap-2 rounded-xl border border-dashed border-gray-300 p-6 text-center text-sm text-gray-500">
              <Users size={25} />
              <p>No one assigned yet</p>
              <small>Add scouts or leaders using the fields above.</small>
            </div>
          ) : (
            <div className="grid gap-2">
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
                  <div className="flex items-center gap-3 rounded-lg bg-white p-3" key={`scout-${person.clientKey}`}>
                    <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#edf2e8] font-bold text-[#55734a]">{initials}</div>

                    <div className="min-w-0 flex-1 break-words text-sm [&_span]:block [&_span]:text-xs [&_span]:text-gray-500">
                      <strong>{person.fullName}</strong>
                      <span>Scout</span>
                    </div>

                    {saved ? (
                      <span className="text-green-700" title="Has a saved record">
                        <CheckCircle2 size={17} />
                      </span>
                    ) : (
                      <button
                        type="button"
                        className="inline-flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-red-700 hover:bg-red-100"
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
                  <div className="flex items-center gap-3 rounded-lg bg-white p-3" key={`leader-${person.clientKey}`}>
                    <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#edf2e8] font-bold text-[#55734a]">{initials}</div>

                    <div className="min-w-0 flex-1 break-words text-sm [&_span]:block [&_span]:text-xs [&_span]:text-gray-500">
                      <strong>{person.fullName}</strong>
                      <span>{person.role || "Leader"}</span>
                    </div>

                    <button
                      type="button"
                      className="inline-flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-red-700 hover:bg-red-100"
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
        <main className="mx-auto w-full max-w-6xl space-y-6 px-4 py-8 sm:px-8">
          <div className="rounded-2xl border border-[#deded4] bg-white p-5 shadow-sm sm:p-7 space-y-5">Loading school registration...</div>
        </main>
      </Shell>
    );
  }

  return (
    <Shell>
      <main className="mx-auto w-full max-w-6xl space-y-6 px-4 py-8 sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#20291f] p-6 text-white [&_h1]:my-3 [&_h1]:text-3xl [&_h1]:font-bold [&_p]:text-white/70">
          <div>
            <span className="block text-xs font-bold uppercase tracking-widest text-scout-accent">SCHOOL REGISTRATION PORTAL</span>
            <h1>Your school,<br /><em>your adventure.</em></h1>
            <p>Complete your school's Scout Hike registration.</p>
          </div>

          <div className="flex items-center gap-3 rounded-xl bg-white/10 p-4 text-[#d9a621] text-xs font-bold">
            <Compass size={28} />
            <span>SCHOOL<br />PROFILE</span>
          </div>
        </div>

        <form className="rounded-2xl border border-[#deded4] bg-white p-5 shadow-sm sm:p-7 space-y-5 [&_h2]:text-xl [&_h2]:font-bold [&_h3]:font-semibold [&>p]:text-sm [&>p]:text-scout-muted" onSubmit={save}>
          <span className="block text-xs font-bold uppercase tracking-widest text-[#92702d]">01 / SCHOOL INFORMATION</span>
          <h2>School details</h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 [&_input]:w-full [&_input]:rounded-lg [&_input]:border [&_input]:border-gray-300 [&_input]:p-3 [&_textarea]:w-full [&_textarea]:rounded-lg [&_textarea]:border [&_textarea]:border-gray-300 [&_textarea]:p-3 [&_select]:w-full [&_select]:rounded-lg [&_select]:border [&_select]:border-gray-300 [&_select]:p-3 [&_label]:grid [&_label]:gap-2 [&_label]:text-sm [&_label]:font-semibold">
            {field("School name", "schoolName", { required: true })}
            {field("School telephone", "schoolPhone", { required: true })}
            {field("School address", "schoolAddress", { required: true, type: "textarea", wide: true })}
            {field("District", "district", { required: true })}
            {field("Scout troop / group", "scoutGroup")}
          </div>

          <div className="my-6 border-t border-[#deded4]" />
          <span className="block text-xs font-bold uppercase tracking-widest text-[#92702d]">02 / SCOUTS</span>

          <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
            <h2>Scout information</h2>
            <span>{participants.length}/{MAX_SCOUTS} scouts</span>
          </div>

          <p>Register exactly 8 scouts. Use Add Scout to add scouts.</p>

          {participants.map((person, index) => {
            const category = getScoutCategory(person);

            return (
              <div className="rounded-2xl border border-[#deded4] bg-white p-5 shadow-sm sm:p-7" key={person.clientKey}>
                <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
                  <div>
                    <h3>Scout {index + 1}</h3>
                    {category && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#edf2e8] px-3 py-1 text-xs font-semibold text-[#55734a]">
                        <UserCheck size={14} />
                        {category}
                      </span>
                    )}
                  </div>

                  <button type="button" className="inline-flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-red-700 hover:bg-red-100" onClick={() => removeScout(index)}>
                    <Trash2 size={15} /> Remove
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 [&_input]:w-full [&_input]:rounded-lg [&_input]:border [&_input]:border-gray-300 [&_input]:p-3 [&_textarea]:w-full [&_textarea]:rounded-lg [&_textarea]:border [&_textarea]:border-gray-300 [&_textarea]:p-3 [&_select]:w-full [&_select]:rounded-lg [&_select]:border [&_select]:border-gray-300 [&_select]:p-3 [&_label]:grid [&_label]:gap-2 [&_label]:text-sm [&_label]:font-semibold">
                  <label>
                    Full name
                    <input className="w-full min-w-0 rounded-lg border border-[#deded4] bg-white px-3 py-3 text-sm font-normal outline-none focus:border-[#92702d]"
                      required
                      value={person.fullName || ""}
                      onChange={e => updatePerson(setParticipants, index, "fullName", e.target.value)}
                    />
                  </label>

                  <label>
                    Age
                    <input className="w-full min-w-0 rounded-lg border border-[#deded4] bg-white px-3 py-3 text-sm font-normal outline-none focus:border-[#92702d]"
                      type="number"
                      required
                      value={person.age ?? ""}
                      onChange={e => updatePerson(setParticipants, index, "age", e.target.value)}
                    />
                  </label>

                  <label>
                    Gender
                    <select className="w-full min-w-0 rounded-lg border border-[#deded4] bg-white px-3 py-3 text-sm font-normal outline-none focus:border-[#92702d]"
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
                    <input className="w-full min-w-0 rounded-lg border border-[#deded4] bg-white px-3 py-3 text-sm font-normal outline-none focus:border-[#92702d]"
                      value={person.mobileNumber || ""}
                      onChange={e => updatePerson(setParticipants, index, "mobileNumber", e.target.value)}
                    />
                  </label>

                  <label className="sm:col-span-2">
                    Scout rank / membership
                    <select className="w-full min-w-0 rounded-lg border border-[#deded4] bg-white px-3 py-3 text-sm font-normal outline-none focus:border-[#92702d]"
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
                  <p className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                    This participant will be flagged for admin review because this is a boys-only hike.
                  </p>
                )}
              </div>
            );
          })}

          <div className="rounded-2xl border border-[#deded4] bg-white p-5 shadow-sm sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
              <div>
                <h3>Add scouts</h3>
                <small>{participants.length} of {MAX_SCOUTS} registered</small>
              </div>

              <button
                type="button"
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#20291f] px-4 py-3 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-50"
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

          <div className="my-6 border-t border-[#deded4]" />
          <span className="block text-xs font-bold uppercase tracking-widest text-[#92702d]">03 / SCOUT DEVELOPMENT</span>
          <h2>Observations & Challenges</h2>

          <p>
            Assign scouts and leaders to either category. Each person can
            belong to Observation or Challenge, but not both.
          </p>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 items-start">
            {renderAssignmentPanel("Observation")}
            {renderAssignmentPanel("Challenge")}
          </div>

          {records.length > 0 && (
            <>
              <div className="my-6 border-t border-[#deded4]" />
              <h2>Saved records</h2>

              {records.map(record => (
                <div className="rounded-2xl border border-[#deded4] bg-white p-5 shadow-sm sm:p-7" key={record._id}>
                  <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
                    <div>
                      <h3>
                        {record.scoutName || record.participant?.fullName || "Unknown scout"}
                      </h3>
                      <strong>{record.title}</strong>
                      <small>{record.category}</small>
                    </div>

                    <button
                      type="button"
                      className="inline-flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-red-700 hover:bg-red-100"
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

          <div className="my-6 border-t border-[#deded4]" />

          <span className="block text-xs font-bold uppercase tracking-widest text-[#92702d]">04 / APPLICATION DOCUMENTS</span>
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

          {/* REGISTRATION SUBMISSION */}
          <div className="my-6 border-t border-[#deded4]" />

          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700" role="alert">
              {error}
            </div>
          )}

          {message && (
            <div className="flex items-center gap-2 rounded-lg bg-green-50 p-3 text-sm text-green-800" role="status">
              <CheckCircle2 size={18} />
              {message}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-[#f5f3eb] p-5 [&_h3]:font-bold [&_p]:mt-1 [&_p]:text-sm [&_p]:text-scout-muted">
            <div>
              <h3>Ready to submit?</h3>
              <p>
                Review your school information and all 8 scouts
                before saving your registration.
              </p>
            </div>

            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#20291f] px-4 py-3 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-50"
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
