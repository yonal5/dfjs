
import { useEffect, useState } from "react";
import { ShieldCheck, Save, RefreshCw } from "lucide-react";
import api from "../api";
import Shell from "../components/Shell";
import "./AdminAccounts.css";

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

      setAccounts(data.accounts || []);

      const nextForms = {};

      departments.forEach(department => {
        const account = (data.accounts || []).find(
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

      setMessage(data.message);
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
<main className="admin-content admin-accounts-page">
  return (
    <Shell admin>
      <main className="admin-content admin-accounts-page">

        <span className="eyebrow dark">
          MAIN ADMINISTRATION
        </span>

        <h1>Department accounts</h1>

        <p className="accounts-description">
          Create and update the shared login credentials for
          each administration department.
        </p>

        {message && <div className="success">{message}</div>}
        {error && <div className="error">{error}</div>}

        {loading ? (
          <p>Loading accounts...</p>
        ) : (
          <div className="accounts-grid">
            {departments.map(department => {
              const form = forms[department.id] || {};

              const exists = accounts.some(
                account => account.adminType === department.id
              );

              return (
                <section
                  className="admin-card"
                  key={department.id}
                >
                  <ShieldCheck size={25} />

                  <h2>{department.name}</h2>

                  <p>
                    {exists
                      ? "Update the existing shared account."
                      : "Create the shared department account."}
                  </p>

                  <form
                    onSubmit={event => {
                      event.preventDefault();
                      saveAccount(department.id);
                    }}
                  >
                    <label>
                      Account name
                      <input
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
                      Department email
                      <input
                        type="email"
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
                      {exists
                        ? "New password (leave blank to keep current)"
                        : "Password"}

                      <input
                        type="password"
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
                      className="button button-green full"
                      type="submit"
                      disabled={busy === department.id}
                    >
                      <Save size={16} />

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

        <button
          className="button accounts-refresh"
          onClick={loadAccounts}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Refresh accounts
        </button>

      </main>

      <style>{`
        .admin-accounts-page {
          min-height: 75vh;
          padding-bottom: 45px;
        }

        .admin-accounts-page .accounts-description {
          max-width: 650px;
          line-height: 1.7;
          color: #77776c;
        }

        .admin-accounts-page .accounts-grid {
          display: grid;
          grid-template-columns:
            repeat(auto-fit, minmax(280px, 1fr));
          gap: 20px;
          margin-top: 25px;
          align-items: stretch;
        }

        .admin-accounts-page .admin-card {
          display: flex;
          flex-direction: column;
          padding: 25px;
          border-radius: 15px;
          background: #fffdf8;
          border: 1px solid #e5dfd3;
          box-shadow: 0 5px 18px rgba(30, 35, 25, 0.045);
          min-width: 0;
        }

        .admin-accounts-page .admin-card > svg {
          color: #d9a621;
          margin-bottom: 12px;
        }

        .admin-accounts-page .admin-card h2 {
          margin: 5px 0 10px;
          color: #2b2b21;
          font-size: 19px;
          line-height: 1.4;
        }

        .admin-accounts-page .admin-card p {
          color: #77776c;
          font-size: 14px;
          line-height: 1.6;
          margin-bottom: 20px;
        }

        .admin-accounts-page .admin-card form {
          display: flex;
          flex-direction: column;
          gap: 16px;
          margin-top: auto;
        }

        .admin-accounts-page .admin-card label {
          display: flex;
          flex-direction: column;
          gap: 7px;
          color: #393e46;
          font-size: 13px;
          font-weight: 600;
        }

        .admin-accounts-page .admin-card input {
          width: 100%;
          min-width: 0;
          box-sizing: border-box;
          padding: 12px 13px;
          border: 1px solid #ded8ca;
          border-radius: 8px;
          background: #fff;
          color: #2b2b21;
          font: inherit;
          font-size: 14px;
          outline: none;
          transition: border-color .2s, box-shadow .2s;
        }

        .admin-accounts-page .admin-card input:focus {
          border-color: #d9a621;
          box-shadow: 0 0 0 3px rgba(217, 166, 33, .13);
        }

        .admin-accounts-page .admin-card button {
          width: 100%;
          justify-content: center;
          margin-top: 5px;
        }

        .admin-accounts-page .accounts-refresh {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          margin-top: 22px;
        }

        .admin-accounts-page .accounts-refresh:disabled {
          opacity: .6;
          cursor: not-allowed;
        }

        .admin-accounts-page .success,
        .admin-accounts-page .error {
          margin-top: 18px;
          padding: 12px 15px;
          border-radius: 9px;
        }

        @media (max-width: 600px) {
          .admin-accounts-page .accounts-grid {
            grid-template-columns: 1fr;
            gap: 15px;
          }

          .admin-accounts-page .admin-card {
            padding: 20px;
          }
        }
      `}</style>
    </Shell>
  );
}
