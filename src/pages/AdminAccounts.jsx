
import { useEffect, useState } from "react";
import { Save, RefreshCw, ShieldCheck } from "lucide-react";
import api from "../api";
import Shell from "../components/Shell";

const departments = [
  { id: "registration", name: "Registration Centre", role: "Registration Organisers" },
  { id: "event", name: "Event Organisers", role: "Event Management" },
  { id: "checkpoint", name: "Checkpoint Assessors", role: "Checkpoint & Scoring" }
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
      const loaded = data.accounts || [];

      setAccounts(loaded);

      const nextForms = {};

      departments.forEach(({ id }) => {
        const account = loaded.find(item => item.adminType === id);

        nextForms[id] = {
          name: account?.name || "",
          email: account?.email || "",
          password: ""
        };
      });

      setForms(nextForms);
    } catch (err) {
      setError(err.response?.data?.message || "Could not load department accounts.");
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

      setMessage(data.message || "Department account saved successfully.");
      await loadAccounts();
    } catch (err) {
      setError(err.response?.data?.message || "Could not save the account.");
    } finally {
      setBusy("");
    }
  };

  return (
    <Shell admin>
      <main className="admin-content department-accounts">

        <header className="da-header">
          <div>
            <span className="eyebrow dark">MAIN ADMINISTRATION</span>
            <h1>Department Accounts</h1>
            <p>Manage administrator login credentials and department access.</p>
          </div>

          <button
            className="da-refresh"
            type="button"
            onClick={loadAccounts}
            disabled={loading || Boolean(busy)}
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </header>

        <div className="da-divider" />

        {message && (
          <div className="da-notice da-success" role="status">
            {message}
          </div>
        )}

        {error && (
          <div className="da-notice da-error" role="alert">
            {error}
          </div>
        )}

        {loading ? (
          <div className="da-loading">
            <RefreshCw size={20} className="da-spin" />
            Loading department accounts...
          </div>
        ) : (
          <div className="da-grid">
            {departments.map(department => {
              const { id, name, role } = department;
              const form = forms[id] || {};
              const exists = accounts.some(
                account => account.adminType === id
              );

              return (
                <section className="da-card" key={id}>
                  <div className="da-card-top">
                    <div className="da-icon">
                      <ShieldCheck size={21} />
                    </div>

                    <div className="da-card-title">
                      <h2>{name}</h2>
                      <p>{role}</p>
                    </div>

                    <span className={`da-status ${exists ? "active" : "inactive"}`}>
                      {exists ? "Active" : "Not created"}
                    </span>
                  </div>

                  <div className="da-card-divider" />

                  <form
                    className="da-form"
                    onSubmit={event => {
                      event.preventDefault();
                      saveAccount(id);
                    }}
                  >
                    <label>
                      Account name
                      <input
                        type="text"
                        placeholder="Enter account name"
                        value={form.name || ""}
                        onChange={event =>
                          changeField(id, "name", event.target.value)
                        }
                        required
                      />
                    </label>

                    <label>
                      Department email
                      <input
                        type="email"
                        placeholder="Enter email address"
                        value={form.email || ""}
                        onChange={event =>
                          changeField(id, "email", event.target.value)
                        }
                        required
                      />
                    </label>

                    <label>
                      Password
                      <input
                        type="password"
                        placeholder={
                          exists
                            ? "Leave blank to keep current password"
                            : "Create a password"
                        }
                        minLength={8}
                        value={form.password || ""}
                        onChange={event =>
                          changeField(id, "password", event.target.value)
                        }
                        required={!exists}
                        autoComplete="new-password"
                      />
                      {exists && (
                        <small>Only enter a password if you want to change it.</small>
                      )}
                    </label>

                    <button
                      type="submit"
                      className="da-save"
                      disabled={busy === id}
                    >
                      <Save size={16} />
                      {busy === id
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
      </main>

      <style>{`
        .department-accounts {
          max-width: 1250px;
          padding-bottom: 45px;
        }

        .da-header {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 20px;
          margin-bottom: 24px;
        }

        .da-header h1 {
          margin: 9px 0 5px;
          color: #2b2b21;
          font-size: clamp(25px, 3vw, 32px);
          font-weight: 750;
          letter-spacing: -0.8px;
        }

        .da-header p {
          margin: 0;
          color: #77776c;
          font-size: 14px;
          line-height: 1.6;
        }

        .da-refresh {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          flex-shrink: 0;
          padding: 10px 15px;
          border: 1px solid #ded8ca;
          border-radius: 8px;
          background: #fffdf8;
          color: #393e36;
          font-size: 13px;
          font-weight: 650;
          cursor: pointer;
          transition: .2s ease;
        }

        .da-refresh:hover:not(:disabled) {
          border-color: #d9a621;
          background: #faf6e9;
        }

        .da-refresh:disabled {
          opacity: .55;
          cursor: not-allowed;
        }

        .da-divider {
          height: 1px;
          margin-bottom: 25px;
          background: #e8e3d8;
        }

        .da-notice {
          margin-bottom: 20px;
          padding: 12px 15px;
          border-radius: 8px;
          font-size: 13px;
        }

        .da-success {
          background: #eaf5ed;
          color: #28643b;
          border: 1px solid #cde5d2;
        }

        .da-error {
          background: #fff0ed;
          color: #a53b30;
          border: 1px solid #f0d0ca;
        }

        .da-loading {
          min-height: 220px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 11px;
          color: #77776c;
          font-size: 14px;
        }

        .da-spin {
          animation: da-rotate 1s linear infinite;
        }

        @keyframes da-rotate {
          to { transform: rotate(360deg); }
        }

        .da-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 18px;
          align-items: start;
        }

        .da-card {
          min-width: 0;
          padding: 21px;
          border: 1px solid #e2ddcf;
          border-radius: 11px;
          background: #fffdf8;
          box-shadow: 0 2px 8px rgba(43,43,33,.035);
          transition: border-color .2s ease, box-shadow .2s ease;
        }
        .da-page {
          width: 100%;
          max-width: 1200px;
          margin: 0 auto;
          padding: 32px 24px;
          box-sizing: border-box;
        }
        .da-card:hover {
          border-color: #d9c58b;
          box-shadow: 0 5px 15px rgba(43,43,33,.055);
        }

        .da-card-top {
          display: flex;
          align-items: center;
          gap: 12px;
          min-width: 0;
        }

        .da-icon {
          display: grid;
          place-items: center;
          flex-shrink: 0;
          width: 42px;
          height: 42px;
          border-radius: 10px;
          background: #f5edda;
          color: #a77d13;
        }

        .da-card-title {
          flex: 1;
          min-width: 0;
        }

        .da-card-title h2 {
          margin: 0 0 4px;
          color: #2b2b21;
          font-size: 15px;
          font-weight: 700;
          line-height: 1.4;
        }

        .da-card-title p {
          margin: 0;
          color: #89877d;
          font-size: 12px;
        }

        .da-status {
          flex-shrink: 0;
          padding: 5px 8px;
          border-radius: 20px;
          font-size: 10px;
          font-weight: 700;
          white-space: nowrap;
        }

        .da-status.active {
          background: #eaf3e9;
          color: #397047;
        }

        .da-status.inactive {
          background: #f1eee7;
          color: #777166;
        }

        .da-card-divider {
          height: 1px;
          margin: 19px 0;
          background: #eee9de;
        }

        .da-form {
          display: flex;
          flex-direction: column;
          gap: 15px;
        }

        .da-form label {
          display: flex;
          flex-direction: column;
          gap: 7px;
          color: #45453b;
          font-size: 12px;
          font-weight: 650;
        }

        .da-form input {
          width: 100%;
          min-height: 41px;
          padding: 10px 12px;
          box-sizing: border-box;
          border: 1px solid #e0dbcf;
          border-radius: 7px;
          outline: none;
          background: #fff;
          color: #2b2b21;
          font: inherit;
          font-size: 13px;
          font-weight: 400;
          transition: border-color .2s, box-shadow .2s;
        }

        .da-form input::placeholder {
          color: #aaa79c;
        }

        .da-form input:focus {
          border-color: #c9a13d;
          box-shadow: 0 0 0 3px rgba(217,166,33,.12);
        }

        .da-form small {
          color: #89877d;
          font-size: 11px;
          font-weight: 400;
          line-height: 1.5;
        }

        .da-save {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 9px;
          width: 100%;
          min-height: 42px;
          margin-top: 3px;
          padding: 10px 14px;
          border: 0;
          border-radius: 7px;
          background: #343d31;
          color: #fffdf8;
          font-size: 13px;
          font-weight: 650;
          cursor: pointer;
          transition: background .2s, transform .2s;
        }

        .da-save:hover:not(:disabled) {
          background: #46533f;
          transform: translateY(-1px);
        }

        .da-save:disabled {
          opacity: .6;
          cursor: not-allowed;
        }

        @media (min-width: 1100px) {
          .da-grid {
            grid-template-columns: repeat(3, minmax(0, 1fr));
          }
        }

        @media (max-width: 650px) {
          .da-header {
            align-items: flex-start;
            flex-direction: column;
          }

          .da-refresh {
            width: 100%;
          }

          .da-grid {
            grid-template-columns: 1fr;
          }

          .da-card {
            padding: 18px;
          }
        }
      `}</style>
    </Shell>
  );
}
