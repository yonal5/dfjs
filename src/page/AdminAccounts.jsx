
import { useEffect, useState } from "react";
import { ShieldCheck, Save, RefreshCw } from "lucide-react";
import api from "../api";
import Shell from "../components/Shell";

const departments = [
  {
    id: "registration",
    name: "Registration Centre Organisers"
  },
  {
    id: "event",
    name: "Event Organisers"
  },
  {
    id: "checkpoint",
    name: "Checkpoint Assessors / Point Officers"
  }
];

export default function AdminAccounts() {
  const [accounts, setAccounts] = useState([]);
  const [forms, setForms] = useState({});
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");
  const [loading, setLoading] = useState(true);

  // LOAD DEPARTMENT ACCOUNTS
  const loadAccounts = async () => {
    setLoading(true);
    setError("");

    try {
      const { data } = await api.get("/admin/accounts");

      const loadedAccounts = data.accounts || [];

      setAccounts(loadedAccounts);

      const nextForms = {};

      departments.forEach(department => {
        const account = loadedAccounts.find(
          item => item.adminType === department.id
        );

        nextForms[department.id] = {
          name: account?.name || "",
          email: account?.email || "",
          password: ""
        };
      });

      setForms(nextForms);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Could not load admin accounts."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAccounts();
  }, []);

  // HANDLE INPUT CHANGES
  const changeField = (department, field, value) => {
    setForms(previous => ({
      ...previous,
      [department]: {
        ...previous[department],
        [field]: value
      }
    }));
  };

  // CREATE OR UPDATE ACCOUNT
  const saveAccount = async department => {
    const form = forms[department];

    if (!form?.name?.trim() || !form?.email?.trim()) {
      setError("Please enter the department name and email.");
      return;
    }

    setBusy(department);
    setMessage("");
    setError("");

    try {
      const { data } = await api.put(
        `/admin/accounts/${department}`,
        form
      );

      setMessage(
        data.message || "Account saved successfully."
      );

      await loadAccounts();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Could not save this account."
      );
    } finally {
      setBusy("");
    }
  };

  return (
    <Shell admin>
      <main className="admin-content admin-accounts-page">

        {/* PAGE HEADER */}
        <header className="accounts-header">

          <span className="eyebrow dark accounts-eyebrow">
            MAIN ADMINISTRATION
          </span>

          <h1 className="accounts-heading">
            Department accounts
          </h1>

          <p className="accounts-description">
            Create and update the shared login credentials for
            each administration department.
          </p>

        </header>

        {/* SUCCESS MESSAGE */}
        {message && (
          <div
            className="success accounts-message"
            role="status"
          >
            {message}
          </div>
        )}

        {/* ERROR MESSAGE */}
        {error && (
          <div
            className="error accounts-message"
            role="alert"
          >
            {error}
          </div>
        )}

        {/* LOADING */}
        {loading ? (
          <div className="accounts-loading">
            <RefreshCw
              className="accounts-loading-icon"
              size={20}
            />
            <span>Loading department accounts...</span>
          </div>
        ) : (

          /* DEPARTMENT CARDS */
          <div className="accounts-grid">

            {departments.map(department => {
              const form = forms[department.id] || {};

              const exists = accounts.some(
                account =>
                  account.adminType === department.id
              );

              return (
                <section
                  className="admin-card accounts-card"
                  key={department.id}
                >

                  {/* CARD HEADER */}
                  <div className="accounts-card-header">

                    <div className="accounts-icon">
                      <ShieldCheck size={25} />
                    </div>

                    <h2 className="accounts-card-heading">
                      {department.name}
                    </h2>

                    <p className="accounts-card-description">
                      {exists
                        ? "Update the existing shared account."
                        : "Create the shared department account."}
                    </p>

                  </div>

                  {/* ACCOUNT FORM */}
                  <form
                    className="accounts-form"
                    onSubmit={event => {
                      event.preventDefault();
                      saveAccount(department.id);
                    }}
                  >

                    {/* ACCOUNT NAME */}
                    <label className="accounts-field">

                      <span className="accounts-label">
                        Account name
                      </span>

                      <input
                        className="accounts-input"
                        type="text"
                        placeholder="Enter account name"
                        value={form.name || ""}
                        onChange={event =>
                          changeField(
                            department.id,
                            "name",
                            event.target.value
                          )
                        }
                        required
                      />

                    </label>

                    {/* EMAIL */}
                    <label className="accounts-field">

                      <span className="accounts-label">
                        Department email
                      </span>

                      <input
                        className="accounts-input"
                        type="email"
                        placeholder="Enter department email"
                        value={form.email || ""}
                        onChange={event =>
                          changeField(
                            department.id,
                            "email",
                            event.target.value
                          )
                        }
                        required
                      />

                    </label>

                    {/* PASSWORD */}
                    <label className="accounts-field">

                      <span className="accounts-label">
                        {exists
                          ? "New password (leave blank to keep current)"
                          : "Password"}
                      </span>

                      <input
                        className="accounts-input"
                        type="password"
                        placeholder={
                          exists
                            ? "Enter a new password"
                            : "Create a password"
                        }
                        minLength={8}
                        value={form.password || ""}
                        onChange={event =>
                          changeField(
                            department.id,
                            "password",
                            event.target.value
                          )
                        }
                        required={!exists}
                        autoComplete="new-password"
                      />

                    </label>

                    {/* SAVE BUTTON */}
                    <button
                      className="button button-green full accounts-save"
                      type="submit"
                      disabled={busy === department.id}
                    >

                      <Save size={17} />

                      <span>
                        {busy === department.id
                          ? "Saving..."
                          : exists
                            ? "Update account"
                            : "Create account"}
                      </span>

                    </button>

                  </form>

                </section>
              );
            })}

          </div>
        )}

        {/* REFRESH BUTTON */}
        <div className="accounts-footer">

          <button
            className="button accounts-refresh"
            type="button"
            onClick={loadAccounts}
            disabled={loading || Boolean(busy)}
          >

            <RefreshCw
              className="accounts-refresh-icon"
              size={17}
            />

            <span>Refresh accounts</span>

          </button>

        </div>

        <style>{String.raw`
/* =====================================
   ADMIN ACCOUNTS PAGE
===================================== */

.admin-accounts-page {
  width: 100%;
  max-width: 1600px;
  min-height: 75vh;
  box-sizing: border-box;
  margin: 0 auto;
  padding: 38px 35px 65px;
}

/* =====================================
   PAGE HEADER
===================================== */

.accounts-header {
  margin-bottom: 30px;
}

.accounts-eyebrow {
  display: inline-block;
  margin-bottom: 12px;
  letter-spacing: 2px;
}

.accounts-heading {
  margin: 0 0 12px;
  color: #2b2b21;
  font-size: clamp(25px, 3vw, 32px);
  font-weight: 700;
  line-height: 1.3;
}

.accounts-description {
  max-width: 680px;
  margin: 0;
  color: #77776c;
  font-size: 15px;
  line-height: 1.8;
}

/* =====================================
   SUCCESS AND ERROR MESSAGES
===================================== */

.accounts-message {
  margin: 0 0 22px;
  padding: 14px 17px;
  border-radius: 9px;
  font-size: 14px;
  line-height: 1.6;
}

.accounts-message.success {
  background: #eaf5e9;
  color: #28623b;
}

.accounts-message.error {
  background: #fff0ed;
  color: #a33b2e;
}

/* =====================================
   LOADING STATE
===================================== */

.accounts-loading {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  min-height: 200px;
  color: #77776c;
  font-size: 15px;
}

.accounts-loading-icon {
  animation: accounts-spin 1.2s linear infinite;
}

@keyframes accounts-spin {
  to {
    transform: rotate(360deg);
  }
}

/* =====================================
   DEPARTMENT GRID
===================================== */

.accounts-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 22px;
  width: 100%;
  align-items: stretch;
}

/* =====================================
   DEPARTMENT CARDS
   Keep the original admin-card theme.
===================================== */

.accounts-card {
  display: flex;
  flex-direction: column;
  min-width: 0;
  box-sizing: border-box;
  padding: 26px;
  border-radius: 12px;
  transition:
    transform 0.2s ease,
    box-shadow 0.2s ease;
}

.accounts-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 9px 24px rgba(30, 35, 25, 0.08);
}

/* CARD HEADER */

.accounts-card-header {
  margin-bottom: 23px;
}

.accounts-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 42px;
  height: 42px;
  margin-bottom: 14px;
  border-radius: 10px;
  background: rgba(217, 166, 33, 0.10);
  color: #d9a621;
}

.accounts-card-heading {
  margin: 0 0 11px;
  color: #2b2b21;
  font-size: 19px;
  font-weight: 700;
  line-height: 1.45;
}

.accounts-card-description {
  margin: 0;
  color: #77776c;
  font-size: 13px;
  line-height: 1.7;
}

/* =====================================
   ACCOUNT FORM
===================================== */

.accounts-form {
  display: flex;
  flex-direction: column;
  gap: 17px;
  margin-top: auto;
}

.accounts-field {
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: 100%;
  min-width: 0;
}

.accounts-label {
  color: #393e46;
  font-size: 13px;
  font-weight: 600;
  line-height: 1.5;
}

.accounts-input {
  display: block;
  width: 100%;
  min-width: 0;
  height: 43px;
  box-sizing: border-box;
  padding: 0 13px;
  border: 1px solid #ded8ca;
  border-radius: 8px;
  background: #fff;
  color: #2b2b21;
  font-family: inherit;
  font-size: 13px;
  outline: none;
  transition:
    border-color 0.2s ease,
    box-shadow 0.2s ease;
}

.accounts-input::placeholder {
  color: #aaa79e;
}

.accounts-input:hover {
  border-color: #c9bea8;
}

.accounts-input:focus {
  border-color: #d9a621;
  box-shadow: 0 0 0 3px rgba(217, 166, 33, 0.13);
}

/* =====================================
   SAVE BUTTON
   Preserve original global button style.
===================================== */

.accounts-save {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 9px;
  width: 100%;
  min-height: 44px;
  margin-top: 5px;
}

.accounts-save:disabled {
  opacity: 0.65;
  cursor: not-allowed;
}

/* =====================================
   REFRESH BUTTON
===================================== */

.accounts-footer {
  display: flex;
  justify-content: flex-start;
  margin-top: 25px;
}

.accounts-refresh {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 9px;
  min-height: 43px;
  padding: 0 17px;
}

.accounts-refresh-icon {
  transition: transform 0.3s ease;
}

.accounts-refresh:hover .accounts-refresh-icon {
  transform: rotate(45deg);
}

.accounts-refresh:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* =====================================
   TABLET
===================================== */

@media (max-width: 1100px) {
  .admin-accounts-page {
    padding: 32px 25px 55px;
  }

  .accounts-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 18px;
  }

  .accounts-card {
    padding: 23px;
  }
}

/* =====================================
   MOBILE
===================================== */

@media (max-width: 650px) {
  .admin-accounts-page {
    padding: 25px 16px 45px;
  }

  .accounts-header {
    margin-bottom: 23px;
  }

  .accounts-heading {
    font-size: 25px;
  }

  .accounts-description {
    font-size: 14px;
  }

  .accounts-grid {
    grid-template-columns: 1fr;
    gap: 16px;
  }

  .accounts-card {
    padding: 21px;
  }

  .accounts-card-heading {
    font-size: 18px;
  }

  .accounts-footer {
    margin-top: 20px;
  }

  .accounts-refresh {
    width: 100%;
  }
}

/* =====================================
   SMALL MOBILE
===================================== */

@media (max-width: 380px) {
  .admin-accounts-page {
    padding-right: 12px;
    padding-left: 12px;
  }

  .accounts-card {
    padding: 17px;
  }

  .accounts-input {
    font-size: 12px;
  }
}
`} </style>
      </main>
    </Shell>
  );
}
