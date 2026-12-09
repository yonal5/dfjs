
import { Link } from "react-router-dom";

import {
  Compass,
  ArrowRight,
  Leaf,
  ShieldCheck,
  ClipboardList,
  CalendarDays,
  MapPinCheck
} from "lucide-react";

import Shell from "../components/Shell";

export default function HomePage() {
  return (
    <Shell>
      <main>
        {/* HERO SECTION */}
        <section className="hero">
          <div className="hero-content">
            <span className="eyebrow">
              <Leaf size={14} />
              G.L.G.M.C.T ADVENTURE STARTS HERE
            </span>

            <h1>
              G.L.GALAPPATHTHI MEMORIAL CHALLENGE TROPHY
            </h1>

            <p>
              A place for schools to register their Scout Hike groups
              and prepare for the next great adventure.
            </p>

            <div className="hero-actions">
              <Link className="button button-light" to="/register">
                Register to Start HIKING
                <ArrowRight size={17} />
              </Link>

              <Link className="text-link" to="/login">
                Already registered? Sign in
              </Link>
            </div>

            <div className="hero-note">
              <span className="dot" />
              Registration portal is open
            </div>
          </div>

          <div className="hero-stamp">
            <img
              src="/school-logo.png"
              alt="School Logo"
              style={{
                width: "285px",
                height: "285px",
                objectFit: "contain"
              }}
            />
          </div>
        </section>

        {/* ADMIN ACCESS */}
        <section className="admin-access-section">
          <div className="admin-access-heading">
            <span className="eyebrow dark">
              AUTHORISED ACCESS
            </span>

            <h2>Programme administration</h2>

            <p>
              Select your department to access the Scout Hike
              administration portal.
            </p>
          </div>

          <div className="admin-access-grid">

            {/* MAIN ADMIN */}
            <Link
              to="/admin/login/main"
              className="admin-access-card"
            >
              <ShieldCheck size={27} />

              <h3>Main Administrator</h3>

              <p>
                Full system management and control.
              </p>

              <span>Admin login →</span>
            </Link>

            {/* REGISTRATION */}
            <Link
              to="/admin/login/registration"
              className="admin-access-card"
            >
              <ClipboardList size={27} />

              <h3>Registration Centre</h3>

              <p>
                Schools, scouts and participant registrations.
              </p>

              <span>Admin login →</span>
            </Link>

            {/* EVENTS */}
            <Link
              to="/admin/login/event"
              className="admin-access-card"
            >
              <CalendarDays size={27} />

              <h3>Event Organisers</h3>

              <p>
                Manage events and registered participants.
              </p>

              <span>Admin login →</span>
            </Link>

            {/* CHECKPOINTS */}
            <Link
              to="/admin/login/checkpoint"
              className="admin-access-card"
            >
              <MapPinCheck size={27} />

              <h3>Checkpoint Assessors</h3>

              <p>
                Scout assignments, checkpoints and scoring.
              </p>

              <span>Admin login →</span>
            </Link>

          </div>
        </section>

        {/* INTRODUCTION */}
        <section className="intro">
          <div>
            <span className="eyebrow dark">
              THE JOURNEY BEGINS
            </span>

            <h2>
              One trail.
              <br />
              <em>A thousand stories.</em>
            </h2>
          </div>

          <p>
            Each school creates one account and registers its Scout Hike
            group. The programme team manages registrations through
            the administration dashboard.
          </p>
        </section>

        {/* FEATURES */}
        <section className="feature-row">
          <article>
            <span>01</span>

            <h3>Register your school</h3>

            <p>
              Create one account using your school name and email.
            </p>
          </article>

          <article>
            <span>02</span>

            <h3>Add group details</h3>

            <p>
              Enter participant numbers and guardian information.
            </p>
          </article>

          <article>
            <span>03</span>

            <h3>Stay organised</h3>

            <p>
              Update your school's registration whenever needed.
            </p>
          </article>
        </section>
      </main>
    </Shell>
  );
}
