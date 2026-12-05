
import { useEffect, useState } from "react";
import { Compass, UploadCloud, CheckCircle2, ArrowRight } from "lucide-react";
import api from "../api";
import Shell from "../components/Shell";
import FormField from "../components/FormField";
import { emptySchoolProfile } from "../constants/schoolFields";

export default function SchoolPortal() {
  const [profile, setProfile] = useState(emptySchoolProfile);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.get("/profile/me")
      .then(({ data }) => {
        if (data.profile) {
          setProfile({ ...emptySchoolProfile, ...data.profile });
        }
      })
      .catch(() => setError("Could not load school details."));
  }, []);

  const change = event => {
    setProfile(current => ({
      ...current,
      [event.target.name]: event.target.value
    }));
  };

  const save = async event => {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    setError("");

    try {
      await api.put("/profile/me", profile);
      setMessage("School registration saved successfully!");
    } catch (err) {
      setError(err.response?.data?.message || "Could not save details.");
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
      value={profile[name]}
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
          <p className="muted wide">Participant totals update automatically when you add or remove people in your Profile page.</p>

          <div className="form-grid">
            <label>Total registered participants<input type="number" value={profile.participantCount ?? 0} readOnly disabled /></label>
            {field("Number of scout leaders", "leaderCount", { required: true, type: "number" })}
            {field("Other accompanying adults", "otherAdultCount", { type: "number" })}
          </div>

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

