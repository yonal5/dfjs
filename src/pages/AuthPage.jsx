import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Compass, ArrowRight } from "lucide-react";

import { useAuth } from "../auth";
import Shell from "../components/Shell";

export default function AuthPage({ mode }) {

  const { login, register } = useAuth();
  const navigate = useNavigate();

  const isRegister = mode === "register";

  const [form, setForm] = useState({
    schoolName: "",
    email: "",
    password: ""
  });

  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  // ========================================
  // AUTHENTICATION
  // ========================================

  const submit = async event => {

    event.preventDefault();

    if (busy) return;

    setError("");

    if (
      isRegister &&
      new TextEncoder().encode(form.password).length > 72
    ) {
      setError("Password must not exceed 72 bytes.");
      return;
    }

    setBusy(true);

    try {

      const user = isRegister
        ? await register(
            form.schoolName.trim(),
            form.email.trim(),
            form.password
          )
        : await login(
            form.email.trim(),
            form.password
          );

      const adminRoutes = {
        main: "/admin",
        registration: "/admin/registration",
        event: "/admin/events",
        checkpoint: "/admin/checkpoints"
      };

      navigate(
        user.role === "admin"
          ? adminRoutes[user.adminType] || "/admin/access"
          : "/portal",
        { replace: true }
      );

    } catch (err) {

      setError(
        err.response?.data?.message ||
        (
          err.response
            ? "Something went wrong. Please try again."
            : "Unable to connect. Check your internet connection and try again."
        )
      );

    } finally {

      setBusy(false);

    }
  };

  // ========================================
  // INPUT STYLING
  // ========================================

  const inputClass =
    "w-full min-w-0 rounded-sm border border-scout-border bg-scout-surface px-3.5 py-3 text-[13px] outline-none focus:border-scout-accent focus:ring-2 focus:ring-scout-accent/20 max-lg:text-base";

  return (
    <Shell>

      <main
        className="
          grid
          min-h-[680px]
          grid-cols-2
          items-center
          gap-[8%]
          px-[10%]
          py-[65px]

          max-lg:flex
          max-lg:min-h-0
          max-lg:flex-col
          max-lg:items-stretch
          max-lg:gap-8
          max-lg:px-[6%]
          max-lg:pt-8
          max-lg:pb-12
        "
      >

        {/* HERO SECTION */}

        <div
          className="
            relative
            min-h-[490px]
            overflow-hidden
            bg-scout-primary
            px-11
            py-14
            text-scout-surface

            max-lg:min-h-0
            max-lg:px-6
            max-lg:py-8
          "
        >

          <span
            className="
              flex
              items-center
              gap-2
              text-[10px]
              font-bold
              tracking-[2.5px]
              text-scout-accent
            "
          >
            <Compass size={14} />
            YOUR NEXT CHAPTER
          </span>

          <h1
            className="
              my-6
              whitespace-pre-line
              font-serif
              text-[57px]
              leading-none

              max-lg:text-[clamp(32px,10vw,43px)]
              max-lg:leading-[1.12]
            "
          >

            {isRegister ? (
              <>
                Start your
                <br />
                <em className="text-scout-accent">
                  adventure.
                </em>
              </>
            ) : (
              <>
                Welcome
                <br />
                <em className="text-scout-accent">
                  back.
                </em>
              </>
            )}

          </h1>

          <p
            className="
              max-w-[300px]
              text-sm
              leading-[1.8]
              text-[#d7cdbd]
            "
          >

            {isRegister
              ? "Create your school's Scout Hike account."
              : "Sign in to manage your school registration."
            }

          </p>

          {/* MOBILE OVERLAPPING TEXT FIX */}

          <div
            className="
              absolute
              bottom-8
              left-11
              text-[9px]
              tracking-[3px]
              text-scout-accent

              max-lg:static
              max-lg:mt-6
              max-lg:flex
              max-lg:items-center
              max-lg:gap-2
            "
          >
            ST. Servatius College

            <span
              className="
                ml-2
                text-[25px]
                max-lg:ml-0
                max-lg:leading-none
              "
            >
              ✳
            </span>

          </div>

        </div>

        {/* AUTHENTICATION FORM */}

        <div
          className="
            m-auto
            w-full
            max-w-[430px]

            max-lg:mx-auto
            max-lg:my-0
            max-lg:min-w-0
          "
        >

          <span
            className="
              text-[10px]
              font-bold
              tracking-[2.5px]
              text-scout-golden
            "
          >
            {isRegister
              ? "SCHOOL REGISTRATION"
              : "MEMBER ACCESS"
            }
          </span>

          <h2
            className="
              mb-2
              mt-3
              font-serif
              text-[34px]
              font-medium

              max-lg:mb-5
              max-lg:text-[clamp(28px,7.5vw,34px)]
              max-lg:leading-tight
            "
          >
            {isRegister
              ? "Register your school"
              : "Sign in"
            }
          </h2>

          <form
            className="grid gap-4"
            onSubmit={submit}
            aria-busy={busy}
          >

            {/* SCHOOL NAME */}

            {isRegister && (

              <label
                htmlFor="schoolName"
                className="grid gap-2 text-[11px] font-semibold text-scout-brown"
              >

                School name

                <input
                  id="schoolName"
                  name="schoolName"
                  autoComplete="organization"
                  maxLength={100}
                  className={inputClass}
                  required
                  value={form.schoolName}
                  onChange={e =>
                    setForm({
                      ...form,
                      schoolName: e.target.value
                    })
                  }
                  placeholder="School name"
                />

              </label>

            )}

            {/* EMAIL ADDRESS */}

            <label
              htmlFor="email"
              className="grid gap-2 text-[11px] font-semibold text-scout-brown"
            >

              Email address

              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                maxLength={254}
                className={inputClass}
                required
                value={form.email}
                onChange={e =>
                  setForm({
                    ...form,
                    email: e.target.value
                  })
                }
                placeholder="school@example.com"
              />

            </label>

            {/* PASSWORD */}

            <label
              htmlFor="password"
              className="grid gap-2 text-[11px] font-semibold text-scout-brown"
            >

              Password

              <input
                id="password"
                name="password"
                type="password"
                autoComplete={
                  isRegister
                    ? "new-password"
                    : "current-password"
                }
                minLength={
                  isRegister ? 8 : undefined
                }
                className={inputClass}
                required
                value={form.password}
                onChange={e =>
                  setForm({
                    ...form,
                    password: e.target.value
                  })
                }
                placeholder={
                  isRegister
                    ? "At least 8 characters"
                    : "Enter password"
                }
              />

            </label>

            {/* ERROR MESSAGE */}

            {error && (

              <div
                role="alert"
                className="my-3 bg-[#f7e5e1] px-3 py-2.5 text-xs text-[#963f36]"
              >
                {error}
              </div>

            )}

            {/* SUBMIT BUTTON */}

            <button
              type="submit"
              disabled={busy}
              className="
                mt-2
                inline-flex
                w-full
                items-center
                justify-center
                gap-3
                rounded-sm
                bg-scout-accent
                px-5
                py-4
                text-sm
                font-semibold
                text-scout-secondary
                disabled:opacity-60
              "
            >

              {busy
                ? "Please wait..."
                : isRegister
                  ? "Register school"
                  : "Sign in"
              }

              <ArrowRight size={16} />

            </button>

          </form>

          {/* FIXED MOBILE FOOTER SPACING */}

          <p
            className="
              mt-6
              text-xs
              text-scout-muted

              max-lg:mt-6
              max-lg:leading-relaxed
            "
          >

            {isRegister
              ? "Already registered?"
              : "New school?"
            }{" "}

            <Link
              className="font-bold text-scout-golden"
              to={isRegister ? "/login" : "/register"}
            >
              {isRegister
                ? "Sign in"
                : "Create account"
              }
            </Link>

          </p>

        </div>

      </main>

    </Shell>
  );
}
