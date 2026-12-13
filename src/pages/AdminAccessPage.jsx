import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ShieldCheck,
  ClipboardList,
  CalendarDays,
  MapPinCheck,
  ArrowRight
} from "lucide-react";
import Shell from "../components/Shell";

export default function AdminAccessPage() {
  const departments = [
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

  return (
    <Shell>
      <main className="min-h-[70vh] px-4 py-8 sm:px-6 sm:py-12">
        <section className="mx-auto w-full max-w-5xl">
          <div className="mb-8 space-y-3 [&_h2]:font-serif [&_h2]:text-3xl [&_h2]:font-bold [&_h2]:text-scout-primary sm:[&_h2]:text-4xl [&_p]:max-w-2xl [&_p]:text-sm [&_p]:leading-relaxed [&_p]:text-scout-muted">
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-scout-brown ">AUTHORISED ACCESS</span>
            <h2>Programme administration</h2>
            <p>
              Select your department to access the Scout Hike
              administration portal.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            {departments.map(department => {
              const Icon = department.icon;

              return (
                <Link
                  key={department.id}
                  to={department.path}
                  className="group flex min-h-48 min-w-0 flex-col gap-3 rounded-2xl border border-scout-border bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-scout-golden hover:shadow-lg [&>svg]:text-scout-golden [&>h3]:text-lg [&>h3]:font-bold [&>h3]:text-scout-primary [&>p]:text-sm [&>p]:leading-relaxed [&>p]:text-scout-muted [&>span]:mt-auto [&>span]:inline-flex [&>span]:items-center [&>span]:gap-2 [&>span]:text-sm [&>span]:font-bold [&>span]:text-scout-brown"
                >
                  <Icon size={27} />
                  <h3>{department.title}</h3>
                  <p>{department.description}</p>
                  <span>
                    Admin login <ArrowRight size={15} />
                  </span>
                </Link>
              );
            })}
          </div>

          <div className="mt-8 flex w-full items-center justify-center">
          <Link
            to="/"
            className="group inline-flex items-center justify-center gap-2 rounded-xl border border-scout-border bg-white px-5 py-3 text-sm font-semibold text-scout-secondary shadow-sm transition-all duration-200 hover:border-scout-primary hover:bg-scout-primary hover:text-white hover:shadow-md active:scale-95"
          >
            <ArrowLeft
              size={16}
              className="transition-transform duration-200 group-hover:-translate-x-1"
            />
        
            Back to homepage
          </Link>
        </div>
        </section>
      </main>
    </Shell>
  );
}
