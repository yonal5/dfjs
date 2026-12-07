
import { Link } from "react-router-dom";
import {
  Leaf,
  ShieldCheck,
  ClipboardList,
  CalendarDays,
  MapPinCheck
} from "lucide-react";

import Shell from "../components/Shell";

const adminPages = [
  {
    title: "Main Administrator",
    description: "Full system management and control.",
    icon: ShieldCheck,
    path: "/admin/login/main"
  },
  {
    title: "Registration Centre",
    description: "Schools, scouts and participant registrations.",
    icon: ClipboardList,
    path: "/admin/login/registration"
  },
  {
    title: "Event Organisers",
    description: "Manage events and registered participants.",
    icon: CalendarDays,
    path: "/admin/login/event"
  },
  {
    title: "Checkpoint Assessors",
    description: "Scout assignments, checkpoints and scoring.",
    icon: MapPinCheck,
    path: "/admin/login/checkpoint"
  }
];

export default function HomePage() {
  return (
    <Shell>
      <main>
        <section className="hero">
          <div className="hero-content">
            <span className="eyebrow">
              <Leaf size={14} /> G.L.G.M.C.T ADVENTURE STARTS HERE
            </span>

            <h1>
              G.L.GALAPPATHTHI MEMORIAL CHALLENGE TROPHY
            </h1>

            <p>
              A place for schools to register their Scout Hike groups
              and prepare for the next great adventure.
            </p>

            <div className="admin-access-grid">
              {adminPages.map(admin => {
                const Icon = admin.icon;

                return (
                  <Link
                    key={admin.path}
                    to={admin.path}
                    className="admin-access-card"
                  >
                    <Icon size={27} />
                    <h3>{admin.title}</h3>
                    <p>{admin.description}</p>
                    <span>Sign in →</span>
                  </Link>
                );
              })}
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

        <section className="intro">
          <div>
            <span className="eyebrow dark">THE JOURNEY BEGINS</span>
            <h2>
              One trail.<br />
              <em>A thousand stories.</em>
            </h2>
          </div>

          <p>
            Each school creates one account and registers its Scout Hike
            group. The programme team manages registrations through
            the administration dashboard.
          </p>
        </section>

        <section className="feature-row">
          <article>
            <span>01</span>
            <h3>Register your school</h3>
            <p>Create one account using your school name and email.</p>
          </article>

          <article>
            <span>02</span>
            <h3>Add group details</h3>
            <p>Enter participant numbers and guardian information.</p>
          </article>

          <article>
            <span>03</span>
            <h3>Stay organised</h3>
            <p>Update your school's registration whenever needed.</p>
          </article>
        </section>
      </main>
    </Shell>
  );
}
