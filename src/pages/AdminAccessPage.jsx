
import { Link } from "react-router-dom";

import {
  ArrowLeft,
  ShieldCheck,
  ClipboardList,
  CalendarDays,
  MapPinCheck,
  ArrowRight
} from "lucide-react";
import "./AdminAccessPage.css";
import Shell from "../components/Shell";

const adminDepartments = [
  {
    id: "main",
    title: "Main Administrator",
    description: "Full system management and control.",
    icon: ShieldCheck,
    path: "/admin/login/main"
  },
  {
    id: "registration",
    title: "Registration Centre",
    description: "Schools, scouts and participant registrations.",
    icon: ClipboardList,
    path: "/admin/login/registration"
  },
  {
    id: "event",
    title: "Event Organisers",
    description: "Manage events and registered participants.",
    icon: CalendarDays,
    path: "/admin/login/event"
  },
  {
    id: "checkpoint",
    title: "Checkpoint Assessors",
    description: "Scout assignments, checkpoints and scoring.",
    icon: MapPinCheck,
    path: "/admin/login/checkpoint"
  }
];

export default function AdminAccessPage() {
  return (
    <Shell>
      <main className="admin-access-page">

        {/* PAGE HEADER */}
        <header className="admin-access-page-header">
          <span className="eyebrow dark">
            AUTHORISED ACCESS
          </span>

          <h1>Programme administration</h1>

          <p>
            Select your department to access the Scout Hike
            administration portal.
          </p>
        </header>

        {/* ADMIN DEPARTMENTS */}
        <section className="admin-access-grid">

          {adminDepartments.map(department => {
            const Icon = department.icon;

            return (
              <Link
                key={department.id}
                to={department.path}
                className="admin-access-card"
              >
                <Icon
                  className="admin-access-icon"
                  size={27}
                />

                <h2>{department.title}</h2>

                <p>{department.description}</p>

                <span className="admin-access-card-link">
                  Admin login
                  <ArrowRight size={16} />
                </span>
              </Link>
            );
          })}

        </section>

        {/* BACK TO HOME */}
        <div className="admin-access-back">
          <Link to="/" className="text-link">
            <ArrowLeft size={16} />
            Back to homepage
          </Link>
        </div>

      </main>
    </Shell>
  );
}
