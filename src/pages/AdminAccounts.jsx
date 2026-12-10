
import { useEffect, useState } from "react";
import {
  Save,
  RefreshCw,
  ShieldCheck
} from "lucide-react";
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

  const changeField = (department, field, value) => {
    setForms(previous => ({
      ...previous,
      [department]: {
        ...previous[department],
        [field]: value
      }
    }));
  };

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

      setMessage(data.message || "Account saved successfully.");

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
      <main className="admin-content accounts-page">
        <header className="accounts-header">
          <span className="eyebrow dark">
            MAIN ADMINISTRATION
          </span>

          <h1>Department accounts</h1>

          <p>
            Create and update the shared login credentials for
            each administration department.
          </p>
        </header>

        {message && (
          <div className="accounts-alert success" role="status">
            {message}
          </div>
        )}

        {error && (
          <div className="accounts-alert error" role="alert">
            {error}
          </div>
        )}

        {loading ? (
          <div className="accounts-loading">
            <RefreshCw size={20} className="accounts-spin" />
            <span>Loading department accounts...</span>
          </div>
        ) : (
          <div className="accounts-grid">
            {departments.map(department => {
              const form = forms[department.id] || {};

              const exists = accounts.some(
                account => account.adminType === department.id
              );

              return (
                <section className="admin-card accounts-card" key={department.id}>
                  <div className="accounts-card-header">
                    <div className="accounts-icon">
                      <ShieldCheck size={25} />
                    </div>

                    <h2>{department.name}</h2>

                    <p>
                      {exists
                        ? "Update the existing shared account."
                        : "Create the shared department account."}
                    </p>
                  </div>

                  <form
                    className="accounts-form"
                    onSubmit={event => {
                      event.preventDefault();
                      saveAccount(department.id);
                    }}
                  >
                    <label>
                      <span>Account name</span>
                      <input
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

                    <label>
                      <span>Department email</span>
                      <input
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

                    <label>
                      <span>
                        {exists
                          ? "New password (leave blank to keep current)"
                          : "Password"}
                      </span>

                      <input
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

                    <button
                      className="button button-green full accounts-save"
                      type="submit"
                      disabled={busy === department.id}
                    >
                      <Save size={17} />
                      {busy === department.id
                        ? "Saving..."
                        : exists
                          ? "Update account"
                          : "Create account"}
                    </button>
                  </form>
                </section>
              );
            })}
          </div>
        )}

        <div className="accounts-footer">
          <button
            className="button accounts-refresh"
            type="button"
            onClick={loadAccounts}
            disabled={loading || Boolean(busy)}
          >
            <RefreshCw size={17} />
            Refresh accounts
          </button>
        </div>
      </main>

      <style>{`
        .accounts-page {
          padding-bottom: 45px;
        }

        .accounts-header {
          margin-bottom: 30px;
        }

        .accounts-header h1 {
          margin: 12px 0;
          color: #2b2b21;
          font-size: clamp(27px, 4vw, 36px);
        }

        .accounts-header p {
          max-width: 650px;
          color: #77776c;
          line-height: 1.7;
        }

        .accounts-alert {
          padding: 13px 16px;
          border-radius: 9px;
          margin-bottom: 20px;
          font-size: 14px;
        }

        .accounts-loading {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          padding: 55px 20px;
          color: #77776c;
        }

        .accounts-spin {
          animation: accounts-rotate 1s linear infinite;
        }

        @keyframes accounts-rotate {
          to { transform: rotate(360deg); }
        }

        .accounts-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 22px;
        }

        .accounts-card {
          min-width: 0;
          padding: 25px;
          border: 1px solid #ded8ca;
          border-radius: 13px;
          background: #fffdf8;
          box-sizing: border-box;
        }

        .accounts-card-header {
          margin-bottom: 23px;
        }

        .accounts-icon {
          width: 48px;
          height: 48px;
          display: grid;
          place-items: center;
          margin-bottom: 16px;
          border-radius: 13px;
          background: #d9a62122;
          color: #b48712;
        }

        .accounts-card-header h2 {
          margin: 0 0 8px;
          color: #2b2b21;
          font-size: 19px;
        }

        .accounts-card-header p {
          margin: 0;
          color: #77776c;
          font-size: 13px;
          line-height: 1.6;
        }

        .accounts-form {
          display: flex;
          flex-direction: column;
          gap: 17px;
        }

        .accounts-form label {
          display: flex;
          flex-direction: column;
          gap: 8px;
          color: #393e36;
          font-size: 13px;
          font-weight: 650;
        }

        .accounts-form input {
          width: 100%;
          min-height: 45px;
          padding: 11px 13px;
          box-sizing: border-box;
          border: 1px solid #dcd7ca;
          border-radius: 8px;
          outline: none;
          background: #fff;
          color: #2b2b21;
          font: inherit;
          font-weight: 400;
          transition: border-color .2s, box-shadow .2s;
        }

        .accounts-form input:focus {
          border-color: #d9a621;
          box-shadow: 0 0 0 3px #d9a62120;
        }

        .accounts-save {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 9px;
          min-height: 45px;
          margin-top: 4px;
        }

        .accounts-save:disabled,
        .accounts-refresh:disabled {
          opacity: .6;
          cursor: not-allowed;
        }

        .accounts-footer {
          display: flex;
          justify-content: flex-end;
          margin-top: 27px;
        }

        .accounts-refresh {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 9px;
        }

        @media (max-width: 700px) {
          .accounts-grid {
            grid-template-columns: 1fr;
          }

          .accounts-card {
            padding: 20px;
          }

          .accounts-footer {
            justify-content: stretch;
          }

          .accounts-refresh {
            width: 100%;
          }
        }
      `}</style>
    </Shell>
  );
}
