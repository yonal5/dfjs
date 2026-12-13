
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
      <main className="mx-auto w-full max-w-6xl space-y-8 px-4 py-10 sm:px-6">
        <section className="mb-8 space-y-3 [&_h1]:font-serif [&_h1]:text-3xl [&_h1]:font-bold [&_h1]:text-scout-primary sm:[&_h1]:text-4xl [&_p]:max-w-2xl [&_p]:text-sm [&_p]:leading-relaxed [&_p]:text-scout-muted">
          <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-scout-brown ">
            <LockKeyhole size={13} />
            AUTHORISED ACCESS
          </span>

          <h1>Programme administration</h1>

          <p>
            Select your department to access the Scout Hike
            administration portal.
          </p>
        </section>

        <section className="grid gap-5 sm:grid-cols-2">
          {departments.map((department) => {
            const Icon = department.icon;

            return (
              <article
                className="flex min-w-0 flex-col gap-5 rounded-2xl border border-scout-border bg-white p-5 shadow-sm sm:p-6"
                key={department.id}
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs font-bold tracking-widest text-scout-brown">
                    {department.number}
                  </span>

                  <div className="grid h-12 w-12 place-items-center rounded-xl bg-scout-surface text-scout-brown">
                    <Icon size={25} strokeWidth={1.8} />
                  </div>
                </div>

                <div className="space-y-2 [&_h2]:text-xl [&_h2]:font-bold">
                  <h2>{department.title}</h2>
                  <p className="text-sm font-semibold">
                    {department.description}
                  </p>
                  <p className="text-sm leading-relaxed text-scout-muted">
                    {department.detail}
                  </p>
                </div>

                <div className="mt-auto space-y-3 border-t border-scout-border pt-4 [&>span]:text-[10px] [&>span]:font-bold [&>span]:tracking-widest [&>span]:text-scout-muted">
                  <span>AUTHORISED PERSONNEL ONLY</span>

                  <Link
                    to={`/login?department=${department.id}`}
                    className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-scout-primary px-4 py-3 text-sm font-bold text-white transition-colors hover:bg-[#273426] disabled:cursor-not-allowed disabled:opacity-50 w-full"
                  >
                    Admin login
                    <ArrowRight size={17} />
                  </Link>
                </div>
              </article>
            );
          })}
        </section>

        <div className="flex items-start gap-3 rounded-xl border border-scout-border bg-scout-surface p-4 text-sm text-scout-brown">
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
