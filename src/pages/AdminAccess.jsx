import { Link } from "react-router-dom";
import {
  ShieldCheck,
  ClipboardList,
  CalendarDays,
  MapPin,
  ArrowRight,
  LockKeyhole
} from "lucide-react";
import Shell from "../components/Shell";

const departments = [
  {
    id: "main",
    number: "01",
    title: "Main Administrator",
    description: "Full system management and control.",
    detail: "Manage departments, accounts, registrations, events and the complete programme.",
    icon: ShieldCheck,
    className: "main-admin"
  },
  {
    id: "registration",
    number: "02",
    title: "Registration Centre",
    description: "Schools, scouts and participant registrations.",
    detail: "Review school registrations and manage scout and participant information.",
    icon: ClipboardList,
    className: "registration-admin"
  },
  {
    id: "events",
    number: "03",
    title: "Event Organisers",
    description: "Manage events and registered participants.",
    detail: "Organise events, update event information and view registered participants.",
    icon: CalendarDays,
    className: "events-admin"
  },
  {
    id: "checkpoints",
    number: "04",
    title: "Checkpoint Assessors",
    description: "Scout assignments, checkpoints and scoring.",
    detail: "View assigned scouts, manage checkpoint assessments and enter scores.",
    icon: MapPin,
    className: "checkpoint-admin"
  }
];

export default function AdminAccess() {
  return (
    <Shell>
      <main className="department-page">
        <section className="department-heading">
          <span className="eyebrow dark">
            <LockKeyhole size={13} />
            AUTHORISED ACCESS
          </span>

          <h1>Programme administration</h1>

          <p>
            Select your department to access the Scout Hike
            administration portal.
          </p>
        </section>

        <section className="department-grid">
          {departments.map((department) => {
            const Icon = department.icon;

            return (
              <article
                className={`department-card ${department.className}`}
                key={department.id}
              >
                <div className="department-card-top">
                  <span className="department-number">
                    {department.number}
                  </span>

                  <div className="department-icon">
                    <Icon size={25} strokeWidth={1.8} />
                  </div>
                </div>

                <div className="department-card-content">
                  <h2>{department.title}</h2>

                  <p className="department-description">
                    {department.description}
                  </p>

                  <p className="department-detail">
                    {department.detail}
                  </p>
                </div>

                <div className="department-card-bottom">
                  <span>AUTHORISED PERSONNEL ONLY</span>

                  <Link
                    to={`/login?department=${department.id}`}
                    className="department-login"
                  >
                    Admin login
                    <ArrowRight size={17} />
                  </Link>
                </div>
              </article>
            );
          })}
        </section>

        <div className="department-security-note">
          <ShieldCheck size={19} />
          <p>
            Access is restricted to authorised administration accounts.
            Your department permissions will be applied after login.
          </p>
        </div>
      </main>
    </Shell>
  );
}
