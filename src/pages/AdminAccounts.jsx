
import { useEffect, useState } from "react";
import {
  Save,
  RefreshCw,
  ShieldCheck,
  CheckCircle2,
  AlertCircle
} from "lucide-react";

import api from "../api";
import Shell from "../components/Shell";

const departments = [
  {
    id: "registration",
    name: "Registration Centre",
    role: "Registration Organisers"
  },
  {
    id: "event",
    name: "Event Organisers",
    role: "Event Management"
  },
  {
    id: "checkpoint",
    name: "Checkpoint Assessors",
    role: "Checkpoint & Scoring"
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
      const loaded = data.accounts || [];

      setAccounts(loaded);

      const nextForms = {};

      departments.forEach(({ id }) => {
        const account = loaded.find(
          item => item.adminType === id
        );

        nextForms[id] = {
          name: account?.name || "",
          email: account?.email || "",
          password: ""
        };
      });

      setForms(nextForms);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Could not load department accounts."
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
      setMessage("");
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
        data.message ||
        "Department account saved successfully."
      );

      await loadAccounts();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Could not save the account."
      );
    } finally {
      setBusy("");
    }
  };

  return (
    <Shell admin>
      <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">

        {/* PAGE HEADER */}
        <header className="mb-7 flex flex-col justify-between gap-5 border-b border-[#e8e3d8] pb-6 sm:flex-row sm:items-center">

          <div>
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#a77d13]">
              Main Administration
            </span>

            <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#2b2b21] sm:text-3xl">
              Department Accounts
            </h1>

            <p className="mt-2 text-sm leading-relaxed text-[#77776c]">
              Manage administrator login credentials and department access.
            </p>
          </div>

          <button
            type="button"
            onClick={loadAccounts}
            disabled={loading || Boolean(busy)}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-[#ded8ca] bg-[#fffdf8] px-5 py-3 text-sm font-semibold text-[#393e36] transition hover:border-[#d9a621] hover:bg-[#faf6e9] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>

        </header>

        {/* SUCCESS MESSAGE */}
        {message && (
          <div
            role="status"
            className="mb-6 flex items-center gap-3 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm font-medium text-green-800"
          >
            <CheckCircle2 size={19} className="shrink-0" />
            {message}
          </div>
        )}

        {/* ERROR MESSAGE */}
        {error && (
          <div
            role="alert"
            className="mb-6 flex items-center gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
          >
            <AlertCircle size={19} className="shrink-0" />
            {error}
          </div>
        )}

        {/* LOADING */}
        {loading ? (
          <div className="flex min-h-[300px] flex-col items-center justify-center gap-4 text-[#77776c]">
            <RefreshCw
              size={30}
              className="animate-spin text-[#b18a20]"
            />
            <p className="text-sm font-medium">
              Loading department accounts...
            </p>
          </div>
        ) : (

          /* DEPARTMENT CARDS */
          <div className="grid grid-cols-1 items-start gap-6 md:grid-cols-2 xl:grid-cols-3">

            {departments.map(department => {
              const { id, name, role } = department;
              const form = forms[id] || {};

              const exists = accounts.some(
                account => account.adminType === id
              );

              return (
                <section
                  key={id}
                  className="flex min-w-0 flex-col rounded-xl border border-[#e2ddcf] bg-[#fffdf8] p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-[#d9c58b] hover:shadow-md sm:p-6"
                >

                  {/* CARD HEADER */}
                  <div className="flex items-center gap-3">

                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#f5edda] text-[#a77d13]">
                      <ShieldCheck size={22} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <h2 className="text-sm font-bold leading-5 text-[#2b2b21]">
                        {name}
                      </h2>

                      <p className="mt-1 text-xs text-[#89877d]">
                        {role}
                      </p>
                    </div>

                    <span
                      className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold ${
                        exists
                          ? "bg-green-100 text-green-700"
                          : "bg-[#f1eee7] text-[#777166]"
                      }`}
                    >
                      {exists ? "Active" : "Not created"}
                    </span>

                  </div>

                  {/* DIVIDER */}
                  <div className="my-5 border-t border-[#eee9de]" />

                  {/* ACCOUNT FORM */}
                  <form
                    onSubmit={event => {
                      event.preventDefault();
                      saveAccount(id);
                    }}
                    className="flex flex-col gap-5"
                  >

                    {/* ACCOUNT NAME */}
                    <div className="flex flex-col gap-2">
                      <label
                        htmlFor={`${id}-name`}
                        className="text-xs font-semibold text-[#45453b]"
                      >
                        Account name
                      </label>

                      <input
                        id={`${id}-name`}
                        type="text"
                        placeholder="Enter account name"
                        value={form.name || ""}
                        onChange={event =>
                          changeField(id, "name", event.target.value)
                        }
                        required
                        className="w-full rounded-lg border border-[#e0dbcf] bg-white px-3 py-3 text-sm text-[#2b2b21] outline-none transition placeholder:text-[#aaa79c] focus:border-[#c9a13d] focus:ring-2 focus:ring-[#d9a621]/15"
                      />
                    </div>

                    {/* EMAIL */}
                    <div className="flex flex-col gap-2">
                      <label
                        htmlFor={`${id}-email`}
                        className="text-xs font-semibold text-[#45453b]"
                      >
                        Department email
                      </label>

                      <input
                        id={`${id}-email`}
                        type="email"
                        placeholder="Enter email address"
                        value={form.email || ""}
                        onChange={event =>
                          changeField(id, "email", event.target.value)
                        }
                        required
                        className="w-full rounded-lg border border-[#e0dbcf] bg-white px-3 py-3 text-sm text-[#2b2b21] outline-none transition placeholder:text-[#aaa79c] focus:border-[#c9a13d] focus:ring-2 focus:ring-[#d9a621]/15"
                      />
                    </div>

                    {/* PASSWORD */}
                    <div className="flex flex-col gap-2">
                      <label
                        htmlFor={`${id}-password`}
                        className="text-xs font-semibold text-[#45453b]"
                      >
                        Password
                      </label>

                      <input
                        id={`${id}-password`}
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
                        className="w-full rounded-lg border border-[#e0dbcf] bg-white px-3 py-3 text-sm text-[#2b2b21] outline-none transition placeholder:text-[#aaa79c] focus:border-[#c9a13d] focus:ring-2 focus:ring-[#d9a621]/15"
                      />

                      {exists && (
                        <p className="text-[11px] leading-relaxed text-[#89877d]">
                          Only enter a password if you want to change it.
                        </p>
                      )}
                    </div>

                    {/* SAVE BUTTON */}
                    <button
                      type="submit"
                      disabled={busy === id}
                      className="mt-1 flex w-full items-center justify-center gap-2 rounded-lg bg-[#343d31] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#46533f] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {busy === id ? (
                        <RefreshCw size={17} className="animate-spin" />
                      ) : (
                        <Save size={17} />
                      )}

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
    </Shell>
  );
}
  