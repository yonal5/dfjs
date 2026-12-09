
import { useEffect, useState } from "react";
import {
  ShieldCheck,
  Save,
  RefreshCw,
  Users,
  Plus,
  Trash2,
  UserCheck,
  UserX,
  Mail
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

  const [publicAccounts, setPublicAccounts] = useState([]);
  const [publicForm, setPublicForm] = useState({
    name: "",
    email: ""
  });

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");
  const [loading, setLoading] = useState(true);

  const loadAccounts = async () => {
    setLoading(true);
    setError("");

    try {
      const [departmentResponse, publicResponse] =
        await Promise.all([
          api.get("/admin/accounts"),
          api.get("/admin/public-accounts")
        ]);

      const departmentAccounts =
        departmentResponse.data.accounts || [];

      setAccounts(departmentAccounts);
      setPublicAccounts(publicResponse.data.accounts || []);

      const nextForms = {};

      departments.forEach(department => {
        const account = departmentAccounts.find(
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
        "Could not load accounts."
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

  // CREATE PUBLIC ACCOUNT
  const createPublicAccount = async event => {
    event.preventDefault();

    if (!publicForm.name.trim() || !publicForm.email.trim()) {
      setError("Enter the person's name and Google email.");
      return;
    }

    setBusy("public-create");
    setMessage("");
    setError("");

    try {
      const { data } = await api.post(
        "/admin/public-accounts",
        {
          name: publicForm.name.trim(),
          email: publicForm.email.trim().toLowerCase()
        }
      );

      setMessage(data.message || "Public account created.");
      setPublicForm({ name: "", email: "" });

      await loadAccounts();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Could not create Public account."
      );
    } finally {
      setBusy("");
    }
  };

  // ACTIVATE / DEACTIVATE PUBLIC ACCOUNT
  const togglePublicAccount = async account => {
    const nextStatus = !account.isActive;

    const confirmed = window.confirm(
      `${nextStatus ? "Activate" : "Deactivate"} the Public account for ${account.email}?`
    );

    if (!confirmed) return;

    setBusy(account._id);
    setMessage("");
    setError("");

    try {
      const { data } = await api.patch(
        `/admin/public-accounts/${account._id}`,
        {
          isActive: nextStatus
        }
      );

      setMessage(data.message || "Account status updated.");
      await loadAccounts();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Could not update account status."
      );
    } finally {
      setBusy("");
    }
  };

  // DELETE PUBLIC ACCOUNT
  const deletePublicAccount = async account => {
    const confirmed = window.confirm(
      `Permanently delete the Public account for ${account.email}?`
    );

    if (!confirmed) return;

    setBusy(account._id);
    setMessage("");
    setError("");

    try {
      const { data } = await api.delete(
        `/admin/public-accounts/${account._id}`
      );

      setMessage(data.message || "Public account deleted.");
      await loadAccounts();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Could not delete Public account."
      );
    } finally {
      setBusy("");
    }
  };

  return (
    <Shell admin>
      <main className="admin-content" style={{ minHeight: "75vh" }}>
        <span className="eyebrow dark">
          MAIN ADMINISTRATION
        </span>

        <h1>Account management</h1>

        <p>
          Manage department administrator accounts and approved
          Public Portal Google accounts.
        </p>

        {message && <div className="success">{message}</div>}
        {error && <div className="error">{error}</div>}

        {loading ? (
          <p>Loading accounts...</p>
        ) : (
          <>
            {/* DEPARTMENT ADMIN ACCOUNTS */}
            <section style={{ marginTop: 30 }}>
              <h2>Department accounts</h2>

              <p>
                Create and update the shared login credentials
                for each administration department.
              </p>

              <div style={gridStyle}>
                {departments.map(department => {
                  const form = forms[department.id] || {};

                  const exists = accounts.some(
                    account =>
                      account.adminType === department.id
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
            </section>

            {/* PUBLIC GOOGLE ACCOUNTS */}
            <section className="public-admin-section">
              <div className="public-admin-heading">
                <div>
                  <span className="eyebrow dark">
                    PUBLIC PORTAL ACCESS
                  </span>

                  <h2>
                    <Users size={25} />
                    Public Google accounts
                  </h2>

                  <p>
                    Only people approved by the Main Administrator
                    can sign in to the Public Portal.
                  </p>
                </div>

                <div className="public-count">
                  <strong>{publicAccounts.length}</strong>
                  <span>Accounts</span>
                </div>
              </div>

              {/* CREATE PUBLIC ACCOUNT */}
              <div className="public-create-card">
                <h3>
                  <Plus size={19} />
                  Add a Public user
                </h3>

                <p>
                  Enter the person's name and Google account email.
                  They can use this Google account to access the
                  Public Portal after approval.
                </p>

                <form onSubmit={createPublicAccount}>
                  <label>
                    Person's name
                    <input
                      type="text"
                      placeholder="Enter full name"
                      value={publicForm.name}
                      onChange={event =>
                        setPublicForm(previous => ({
                          ...previous,
                          name: event.target.value
                        }))
                      }
                      required
                    />
                  </label>

                  <label>
                    Google email address
                    <input
                      type="email"
                      placeholder="example@gmail.com"
                      value={publicForm.email}
                      onChange={event =>
                        setPublicForm(previous => ({
                          ...previous,
                          email: event.target.value
                        }))
                      }
                      required
                    />
                  </label>

                  <button
                    className="button button-green"
                    type="submit"
                    disabled={busy === "public-create"}
                  >
                    <Plus size={17} />

                    {busy === "public-create"
                      ? "Creating..."
                      : "Create Public account"}
                  </button>
                </form>
              </div>

              {/* PUBLIC ACCOUNT LIST */}
              <div className="public-list">
                <h3>Approved Public users</h3>

                {publicAccounts.length === 0 ? (
                  <div className="public-empty">
                    <Users size={32} />

                    <p>No Public accounts have been created yet.</p>
                  </div>
                ) : (
                  publicAccounts.map(account => (
                    <article
                      className="public-account-row"
                      key={account._id}
                    >
                      <div className="public-account-info">
                        <div className="public-user-icon">
                          <Users size={20} />
                        </div>

                        <div>
                          <strong>{account.name}</strong>

                          <span>
                            <Mail size={13} />
                            {account.email}
                          </span>

                          <small
                            className={
                              account.isActive
                                ? "public-status active"
                                : "public-status inactive"
                            }
                          >
                            {account.isActive
                              ? "Active"
                              : "Deactivated"}
                          </small>
                        </div>
                      </div>

                      <div className="public-account-actions">
                        <button
                          type="button"
                          className="public-action-button"
                          onClick={() =>
                            togglePublicAccount(account)
                          }
                          disabled={busy === account._id}
                          title={
                            account.isActive
                              ? "Deactivate account"
                              : "Activate account"
                          }
                        >
                          {account.isActive ? (
                            <>
                              <UserX size={16} />
                              Deactivate
                            </>
                          ) : (
                            <>
                              <UserCheck size={16} />
                              Activate
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          className="public-delete-button"
                          onClick={() =>
                            deletePublicAccount(account)
                          }
                          disabled={busy === account._id}
                          title="Delete account"
                        >
                          <Trash2 size={17} />
                          Delete
                        </button>
                      </div>
                    </article>
                  ))
                )}
              </div>
            </section>
          </>
        )}

        <button
          className="button"
          style={{ marginTop: 20 }}
          onClick={loadAccounts}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Refresh accounts
        </button>
      </main>

      <style>{`
        .public-admin-section {
          margin-top: 55px;
          padding-top: 30px;
          border-top: 1px solid #ded8ca;
        }

        .public-admin-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          margin-bottom: 24px;
        }

        .public-admin-heading h2 {
          display: flex;
          align-items: center;
          gap: 10px;
          margin: 8px 0;
        }

        .public-admin-heading p,
        .public-create-card p {
          color: #77776c;
          line-height: 1.6;
        }

        .public-count {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          min-width: 75px;
          min-height: 75px;
          border-radius: 14px;
          background: #fef3e2;
          color: #393e46;
        }

        .public-count strong {
          font-size: 25px;
        }

        .public-count span {
          font-size: 12px;
        }

        .public-create-card {
          padding: 24px;
          border: 1px solid #e3dccd;
          border-radius: 14px;
          background: #fffdf8;
        }

        .public-create-card h3 {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-top: 0;
        }

        .public-create-card form {
          display: grid;
          grid-template-columns: repeat(
            auto-fit,
            minmax(190px, 1fr)
          );
          gap: 15px;
          align-items: end;
          margin-top: 20px;
        }

        .public-create-card label {
          display: flex;
          flex-direction: column;
          gap: 7px;
          font-weight: 600;
          font-size: 14px;
        }

        .public-create-card input {
          width: 100%;
          box-sizing: border-box;
          padding: 12px;
          border: 1px solid #d9d3c7;
          border-radius: 8px;
          font: inherit;
        }

        .public-list {
          margin-top: 35px;
        }

        .public-list > h3 {
          margin-bottom: 15px;
        }

        .public-empty {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
          padding: 35px;
          border: 1px dashed #d5cdbd;
          border-radius: 12px;
          color: #77776c;
          text-align: center;
        }

        .public-account-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 20px;
          padding: 17px;
          margin-bottom: 12px;
          border: 1px solid #e5dfd3;
          border-radius: 12px;
          background: #fffdf8;
        }

        .public-account-info {
          display: flex;
          align-items: center;
          gap: 13px;
          min-width: 0;
        }

        .public-user-icon {
          display: grid;
          place-items: center;
          width: 43px;
          height: 43px;
          min-width: 43px;
          border-radius: 12px;
          background: #fef3e2;
          color: #393e46;
        }

        .public-account-info > div:last-child {
          display: flex;
          flex-direction: column;
          gap: 5px;
          min-width: 0;
        }

        .public-account-info strong {
          color: #2b2b21;
        }

        .public-account-info span {
          display: flex;
          align-items: center;
          gap: 5px;
          color: #77776c;
          font-size: 13px;
          overflow-wrap: anywhere;
        }

        .public-status {
          font-size: 12px;
          font-weight: 700;
        }

        .public-status.active {
          color: #25804c;
        }

        .public-status.inactive {
          color: #b34b3d;
        }

        .public-account-actions {
          display: flex;
          align-items: center;
          gap: 8px;
          flex-wrap: wrap;
        }

        .public-action-button,
        .public-delete-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          padding: 9px 12px;
          border: 1px solid #ded8ca;
          border-radius: 8px;
          background: white;
          color: #393e46;
          font: inherit;
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
        }

        .public-delete-button {
          color: #b43f36;
          border-color: #ebc9c4;
        }

        .public-action-button:disabled,
        .public-delete-button:disabled {
          opacity: .5;
          cursor: not-allowed;
        }

        @media(max-width: 650px) {
          .public-admin-heading {
            align-items: flex-start;
          }

          .public-account-row {
            align-items: flex-start;
            flex-direction: column;
          }

          .public-account-actions {
            width: 100%;
          }

          .public-action-button,
          .public-delete-button {
            flex: 1;
          }
        }
      `}</style>
    </Shell>
  );
}

const gridStyle = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
  gap: 20,
  marginTop: 25
};
