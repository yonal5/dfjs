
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
  Users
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
  const emptyDocuments = {
    birthCertificate: false,
    postalIdentity: false,
    parentsAcceptance: false,
    healthApplication: false
  };
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
function ApplicationDocuments({ documents, onChange }) {
  const documentList = [
    {
      key: "birthCertificate",
      number: "01",
      title: "Birth Certificate",
      description: "A copy of the participant's birth certificate.",
      short: "Birth certificate"
    },
    {
      key: "postalIdentity",
      number: "02",
      title: "Postal Identity Card / International Identity Document",
      description: "A copy of the participant's postal identity card or international identity document.",
      short: "Identity document"
    },
    {
      key: "parentsAcceptance",
      number: "03",
      title: "Parent's Acceptance Form",
      description: "The completed and signed parent or guardian acceptance form.",
      short: "Parent acceptance"
    },
    {
      key: "healthApplication",
      number: "04",
      title: "Health Application Form",
      description: "The completed health information and application form.",
      short: "Health application"
    }
  ];

  const completed = documentList.filter(
    document => Boolean(documents?.[document.key])
  ).length;

  const percentage = (completed / documentList.length) * 100;

  return (
    <section className="application-documents">
      <style>{`
        .application-documents {
          margin-top: 25px;
        }

        .documents-overview {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 18px;
          padding: 22px;
          margin-bottom: 22px;
          border: 1px solid rgba(43, 43, 33, 0.10);
          border-radius: 18px;
          background: linear-gradient(135deg, #f5f1e7, #fffdf8);
        }

        .documents-overview h3 {
          margin: 0 0 6px;
          font-size: 17px;
          color: #20251e;
        }

        .documents-overview p {
          margin: 0;
          font-size: 13px;
          color: #77796f;
        }

        .documents-counter {
          min-width: 65px;
          height: 65px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          border-radius: 17px;
          background: #20291f;
          color: #fff;
          flex-shrink: 0;
        }

        .documents-counter strong {
          font-size: 23px;
          line-height: 1;
        }

        .documents-counter span {
          margin-top: 5px;
          font-size: 10px;
          opacity: .75;
        }

        .documents-progress-track {
          height: 7px;
          margin-top: 16px;
          overflow: hidden;
          border-radius: 30px;
          background: #e3e0d6;
        }

        .documents-progress-fill {
          height: 100%;
          width: var(--progress);
          border-radius: inherit;
          background: linear-gradient(90deg, #6c875b, #a3bd76);
          transition: width .55s cubic-bezier(.2,.8,.2,1);
        }

        .documents-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 16px;
        }

        .document-item {
          position: relative;
          display: flex;
          flex-direction: column;
          min-width: 0;
          min-height: 205px;
          padding: 21px;
          overflow: hidden;
          border: 1px solid rgba(43, 43, 33, .12);
          border-radius: 17px;
          background: #fffefa;
          cursor: pointer;
          transition:
            transform .3s ease,
            box-shadow .3s ease,
            border-color .3s ease,
            background .3s ease;
          animation: documentEnter .55s both;
          animation-delay: var(--delay);
        }

        @keyframes documentEnter {
          from {
            opacity: 0;
            transform: translateY(18px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .document-item:hover {
          transform: translateY(-5px);
          border-color: #879d6e;
          box-shadow: 0 13px 30px rgba(32, 41, 31, .09);
        }

        .document-item.is-complete {
          border-color: rgba(105, 139, 79, .55);
          background: linear-gradient(145deg, #fbfff7, #f4f8ed);
        }

        .document-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 22px;
        }

        .document-number {
          font-size: 12px;
          font-weight: 800;
          letter-spacing: 1.5px;
          color: #a29d8e;
        }

        .document-icon {
          width: 42px;
          height: 42px;
          display: grid;
          place-items: center;
          border-radius: 13px;
          background: #f0eee5;
          color: #535c48;
          transition: transform .3s ease, background .3s ease;
        }

        .document-item:hover .document-icon {
          transform: rotate(-7deg) scale(1.08);
        }

        .document-item.is-complete .document-icon {
          background: #e3efd8;
          color: #537a3f;
        }

        .document-item h3 {
          margin: 0 0 8px;
          color: #24291f;
          font-size: 16px;
          line-height: 1.4;
        }

        .document-item p {
          margin: 0 0 20px;
          color: #818176;
          font-size: 12px;
          line-height: 1.65;
        }

        .document-bottom {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          margin-top: auto;
          padding-top: 13px;
          border-top: 1px solid rgba(43, 43, 33, .09);
        }

        .document-status {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          font-size: 11px;
          font-weight: 700;
          color: #a17c45;
        }

        .is-complete .document-status {
          color: #548043;
        }

        .document-toggle {
          position: relative;
          width: 43px;
          height: 24px;
          flex-shrink: 0;
        }

        .document-toggle input {
          position: absolute;
          opacity: 0;
          width: 1px;
          height: 1px;
        }

        .document-toggle-track {
          position: absolute;
          inset: 0;
          border-radius: 30px;
          background: #d9d6cc;
          transition: background .25s ease;
        }

        .document-toggle-track::after {
          content: "";
          position: absolute;
          top: 3px;
          left: 3px;
          width: 18px;
          height: 18px;
          border-radius: 50%;
          background: white;
          box-shadow: 0 1px 4px rgba(0,0,0,.18);
          transition: transform .25s ease;
        }

        .document-toggle input:checked + .document-toggle-track {
          background: #718d5c;
        }

        .document-toggle input:checked + .document-toggle-track::after {
          transform: translateX(19px);
        }

        .document-toggle input:focus-visible + .document-toggle-track {
          outline: 3px solid rgba(113, 141, 92, .3);
          outline-offset: 3px;
        }

        .documents-complete-message {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 15px 17px;
          margin-top: 18px;
          border: 1px solid #c9dfba;
          border-radius: 13px;
          background: #f1f8eb;
          color: #4e713e;
          font-size: 13px;
          font-weight: 600;
          animation: documentEnter .4s ease both;
        }

        @media (max-width: 650px) {
          .documents-grid {
            grid-template-columns: 1fr;
          }

          .document-item {
            min-height: 185px;
          }

          .documents-overview {
            padding: 17px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .document-item,
          .documents-complete-message {
            animation: none;
          }

          .document-item,
          .documents-progress-fill,
          .document-icon,
          .document-toggle-track,
          .document-toggle-track::after {
            transition: none;
          }
        }
      `}</style>

      <div className="documents-overview">
        <div style={{ flex: 1 }}>
          <h3>Document submission progress</h3>
          <p>
            {completed === 4
              ? "All required documents have been marked as submitted."
              : `${completed} of 4 required documents completed.`}
          </p>

          <div className="documents-progress-track">
            <div
              className="documents-progress-fill"
              style={{ "--progress": `${percentage}%` }}
            />
          </div>
        </div>

        <div className="documents-counter">
          <strong>{completed}/4</strong>
          <span>COMPLETE</span>
        </div>
      </div>

      <div className="documents-grid">
        {documentList.map((document, index) => {
          const isComplete = Boolean(documents?.[document.key]);

          return (
            <label
              key={document.key}
              className={`document-item ${isComplete ? "is-complete" : ""}`}
              style={{ "--delay": `${index * 90}ms` }}
            >
              <div className="document-top">
                <span className="document-number">
                  DOC / {document.number}
                </span>

                <div className="document-icon">
                  {isComplete
                    ? <CheckCircle2 size={22} />
                    : <UploadCloud size={21} />}
                </div>
              </div>

              <h3>{document.title}</h3>
              <p>{document.description}</p>

              <div className="document-bottom">
                <span className="document-status">
                  <CheckCircle2 size={14} />
                  {isComplete ? "Submitted" : "Not submitted"}
                </span>

                <span className="document-toggle">
                  <input
                    type="checkbox"
                    checked={isComplete}
                    onChange={event =>
                      onChange(document.key, event.target.checked)
                    }
                    aria-label={`Mark ${document.short} as submitted`}
                  />
                  <span className="document-toggle-track" />
                </span>
              </div>
            </label>
          );
        })}
      </div>

      {completed === 4 && (
        <div className="documents-complete-message">
          <CheckCircle2 size={19} />
          Excellent! All four required documents are marked as submitted.
        </div>
      )}
    </section>
  );
}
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
              <Trash2 size={15} />
              Remove
            </button>
          </div>

          <div className="form-grid">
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

            <label className="wide">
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
        className="button button-green"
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
      <section className={`assignment-panel ${isObservation ? "observation-panel" : "challenge-panel"}`}>
        <div className="assignment-panel-heading">
          <div className="assignment-icon">
            {isObservation ? <Eye size={22} /> : <Target size={22} />}
          </div>

          <div>
            <h3>{category}</h3>
            <small>{assignedCount} people assigned</small>
          </div>

          <span className="assignment-count">{assignedCount}</span>
        </div>

        <div className="assignment-add-grid">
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

        <div className="assigned-people-area">
          <div className="assigned-people-heading">
            <Users size={16} />
            <strong>Assigned people</strong>
          </div>

          {assignedCount === 0 ? (
            <div className="assignment-empty">
              <Users size={25} />
              <p>No one assigned yet</p>
              <small>Add scouts or leaders using the fields above.</small>
            </div>
          ) : (
            <div className="assigned-people-grid">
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
                  <div className="assigned-person-card" key={`scout-${person.clientKey}`}>
                    <div className="assigned-person-avatar">{initials}</div>

                    <div className="assigned-person-info">
                      <strong>{person.fullName}</strong>
                      <span>Scout</span>
                    </div>

                    {saved ? (
                      <span className="assigned-saved-icon" title="Has a saved record">
                        <CheckCircle2 size={17} />
                      </span>
                    ) : (
                      <button
                        type="button"
                        className="assignment-remove-btn"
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
                  <div className="assigned-person-card leader-assigned-card" key={`leader-${person.clientKey}`}>
                    <div className="assigned-person-avatar">{initials}</div>

                    <div className="assigned-person-info">
                      <strong>{person.fullName}</strong>
                      <span>{person.role || "Leader"}</span>
                    </div>

                    <button
                      type="button"
                      className="assignment-remove-btn"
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

          <div className="participant-heading">
            <h2>Scout information</h2>
            <span>{participants.length}/{MAX_SCOUTS} scouts</span>
          </div>

          <p>Register exactly 8 scouts. Use Add Scout to add scouts.</p>

          {participants.map((person, index) => {
            const category = getScoutCategory(person);

            return (
              <div className="participant-card scout-select-card" key={person.clientKey}>
                <div className="participant-heading">
                  <div>
                    <h3>Scout {index + 1}</h3>
                    {category && (
                      <span className="scout-selected-label">
                        <UserCheck size={14} />
                        {category}
                      </span>
                    )}
                  </div>

                  <button type="button" className="delete-btn" onClick={() => removeScout(index)}>
                    <Trash2 size={15} /> Remove
                  </button>
                </div>

                <div className="form-grid">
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

                  <label className="wide">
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
                  <p className="error">
                    This participant will be flagged for admin review because this is a boys-only hike.
                  </p>
                )}
              </div>
            );
          })}

          <div className="participant-card">
            <div className="participant-heading">
              <div>
                <h3>Add scouts</h3>
                <small>{participants.length} of {MAX_SCOUTS} registered</small>
              </div>

              <button
                type="button"
                className="button button-green"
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

          <div className="form-divider" />
          <span className="eyebrow dark">03 / SCOUT DEVELOPMENT</span>
          <h2>Observations & Challenges</h2>

          <p>
            Assign scouts and leaders to either category. Each person can
            belong to Observation or Challenge, but not both.
          </p>

          <div className="scout-development-grid">
            {renderAssignmentPanel("Observation")}
            {renderAssignmentPanel("Challenge")}
          </div>

          {records.length > 0 && (
            <>
              <div className="form-divider" />
              <h2>Saved records</h2>

              {records.map(record => (
                <div className="participant-card" key={record._id}>
                  <div className="participant-heading">
                    <div>
                      <h3>
                        {record.scoutName || record.participant?.fullName || "Unknown scout"}
                      </h3>
                      <strong>{record.title}</strong>
                      <small>{record.category}</small>
                    </div>

                    <button
                      type="button"
                      className="delete-btn"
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

          <div className="form-divider" />
          <div className="form-divider" />

          <span className="eyebrow dark">04 / APPLICATION DOCUMENTS</span>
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
          <h2>Required documents</h2>
          <p>Tick each document when the school has provided it.</p>

          <div className="participant-card">
            {[
              ["postalIdentity", "Postal identity document"],
              ["parentsAcceptance", "Parents' acceptance application paper"],
              ["healthApplication", "Health application paper"]
            ].map(([key, label]) => (
              <label key={key} className="document-check-row">
                <input
                  type="checkbox"
                  checked={Boolean(profile.applicationDocuments?.[key])}
                  onChange={e => setProfile(current => ({
                    ...current,
                    applicationDocuments: {
                      ...emptyDocuments,
                      ...(current.applicationDocuments || {}),
                      [key]: e.target.checked
                    }
                  }))}
                />
                <span>{label}</span>
              </label>
            ))}
          </div>

          <div className="form-divider" />
          <span className="eyebrow dark">05 / MAIN CONTACT</span>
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
              <CheckCircle2 size={16} />
              {message}
            </div>
          )}

          {error && <div className="error">{error}</div>}

          <button type="submit" className="button button-green" disabled={busy}>
            {busy ? "Saving..." : "Save school registration"}
            <ArrowRight size={16} />
          </button>
        </form>
      </main>
    </Shell>
  );
}
