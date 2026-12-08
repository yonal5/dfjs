
import { useEffect, useState } from "react";
import { ShieldCheck, Save, RefreshCw } from "lucide-react";
import api from "../api";
import Shell from "../components/Shell";

const departments = [
  { id: "registration", name: "Registration Centre Organisers" },
  { id: "event", name: "Event Organisers" },
  { id: "checkpoint", name: "Checkpoint Assessors / Point Officers" }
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
      const list = data.accounts || [];

      setAccounts(list);

      const nextForms = {};

      departments.forEach(department => {
        const account = list.find(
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
      setError("Please enter the account name and email.");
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
      <style>{`
        .account-page {
          width: 100%;
          max-width: 1100px;
          min-height: 75vh;
          margin: 0 auto;
          padding: 24px 18px 45px;
          box-sizing: border-box;
        }

        .account-page * {
          box-sizing: border-box;
        }

        .account-heading {
          margin-bottom: 22px;
        }

        .account-heading h1 {
          margin: 8px 0;
          font-size: clamp(25px, 4vw, 34px);
          color: #2b2b21;
        }

        .account-heading p {
          margin: 0;
          color: #777;
          font-size: 14px;
          line-height: 1.6;
        }

        .account-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 16px;
          align-items: start;
        }

        .account-card {
          min-width: 0;
          padding: 20px;
          border: 1px solid #e8e3d9;
          border-radius: 13px;
          background: #fff;
          box-shadow: 0 3px 12px rgba(0,0,0,.035);
        }

        .account-card-icon {
          width: 40px;
          height: 40px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 10px;
          background: #f5f0e4;
          color: #9a741b;
          margin-bottom: 12px;
        }

        .account-card h2 {
          margin: 0 0 7px;
          font-size: 17px;
          line-height: 1.4;
          color: #2b2b21;
        }

        .account-card p {
          margin: 0 0 18px;
          color: #777;
          font-size: 13px;
          line-height: 1.5;
        }

        .account-form {
          display: grid;
          gap: 13px;
        }

        .account-form label {
          display: grid;
          gap: 6px;
          color: #444;
          font-size: 12px;
          font-weight: 600;
        }

        .account-form input {
          width: 100%;
          min-width: 0;
          height: 40px;
          padding: 0 11px;
          border: 1px solid #ddd8ce;
          border-radius: 7px;
          background: #fff;
          color: #292929;
          font: inherit;
          font-size: 13px;
          outline: none;
          transition: border-color .2s, box-shadow .2s;
        }

        .account-form input:focus {
          border-color: #b18a28;
          box-shadow: 0 0 0 3px rgba(217,166,33,.12);
        }

        .account-save {
          width: 100%;
          min-height: 40px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          border: 0;
          border-radius: 7px;
          background: #2b4735;
          color: white;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          transition: background .2s, opacity .2s;
        }

        .account-save:hover {
          background: #1d3527;
        }

        .account-save:disabled {
          opacity: .6;
          cursor: not-allowed;
        }

        .account-alert {
          padding: 11px 13px;
          margin: 12px 0;
          border-radius: 7px;
          font-size: 13px;
        }

        .account-success {
          background: #eaf5ec;
          color: #28623a;
          border: 1px solid #cce5d1;
        }

        .account-error {
          background: #fff0ed;
          color: #a33426;
          border: 1px solid #f1d0c9;
        }

        .account-refresh {
          margin-top: 18px;
          min-height: 38px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 0 14px;
          border: 1px solid #ded8ca;
          border-radius: 7px;
          background: #fff;
          color: #393e35;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
        }

        .account-refresh:disabled {
          opacity: .55;
          cursor: not-allowed;
        }

        .account-loading {
          padding: 25px 0;
          color: #777;
          font-size: 14px;
        }

        @media (max-width: 650px) {
          .account-page {
            padding: 18px 12px 35px;
          }

          .account-grid {
            grid-template-columns: 1fr;
          }

          .account-card {
            padding: 17px;
          }
        }
      `}</style>

      <main className="account-page">
        <header className="account-heading">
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
          <div className="account-alert account-success">
            {message}
          </div>
        )}

        {error && (
          <div className="account-alert account-error">
            {error}
          </div>
        )}

        {loading ? (
          <div className="account-loading">
            Loading accounts...
          </div>
        ) : (
          <div className="account-grid">
            {departments.map(department => {
              const form = forms[department.id] || {};
              const exists = accounts.some(
                account => account.adminType === department.id
              );

              return (
                <section className="account-card" key={department.id}>
                  <div className="account-card-icon">
                    <ShieldCheck size={22} />
                  </div>

                  <h2>{department.name}</h2>

                  <p>
                    {exists
                      ? "Update the existing shared account."
                      : "Create the shared department account."}
                  </p>

                  <form
                    className="account-form"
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
                      className="account-save"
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
          className="account-refresh"
          onClick={loadAccounts}
          disabled={loading}
        >
          <RefreshCw size={15} />
          Refresh accounts
        </button>
      </main>
    </Shell>
  );
}
