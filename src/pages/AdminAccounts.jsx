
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
      <main className="admin-content admin-accounts-page">

        <header className="accounts-header">
          <span className="eyebrow dark">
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

        {message && (
          <div className="success accounts-message">
            {message}
          </div>
        )}

        {error && (
          <div className="error accounts-message">
            {error}
          </div>
        )}

        {loading ? (
          <p className="accounts-loading">
            Loading accounts...
          </p>
        ) : (
          <div className="accounts-grid">

            {departments.map(department => {
              const form = forms[department.id] || {};

              const exists = accounts.some(
                account => account.adminType === department.id
              );

              return (
                <section
                  className="admin-card accounts-card"
                  key={department.id}
                >
                  <ShieldCheck
                    className="accounts-icon"
                    size={25}
                  />

                  <h2 className="accounts-card-heading">
                    {department.name}
                  </h2>

                  <p className="accounts-card-description">
                    {exists
                      ? "Update the existing shared account."
                      : "Create the shared department account."}
                  </p>

                  <form
                    className="accounts-form"
                    onSubmit={event => {
                      event.preventDefault();
                      saveAccount(department.id);
                    }}
                  >

                    <label className="accounts-label">
                      Account name

                      <input
                        className="accounts-input"
                        type="text"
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

                    <label className="accounts-label">
                      Department email

                      <input
                        className="accounts-input"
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

                    <label className="accounts-label">
                      {exists
                        ? "New password (leave blank to keep current)"
                        : "Password"}

                      <input
                        className="accounts-input"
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
                      className="button button-green full accounts-save"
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
          type="button"
          onClick={loadAccounts}
          disabled={loading || Boolean(busy)}
        >
          <RefreshCw size={16} />
          Refresh accounts
        </button>

      </main>
    </Shell>
  );
}
