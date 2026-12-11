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
      <main className="admin-access-page">
        <section className="admin-access-section">
          <div className="admin-access-heading">
            <span className="eyebrow dark">AUTHORISED ACCESS</span>
            <h2>Programme administration</h2>
            <p>
              Select your department to access the Scout Hike
              administration portal.
            </p>
          </div>

          <div className="admin-access-grid">
            {departments.map(department => {
              const Icon = department.icon;

              return (
                <Link
                  key={department.id}
                  to={department.path}
                  className="admin-access-card"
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

      <style>{`
        .admin-access-page {
          min-height: 70vh;
          padding: 45px 20px;
        }

        .admin-access-section {
          max-width: 1050px;
          margin: 0 auto;
        }

        .admin-access-heading {
          margin-bottom: 35px;
        }

        .admin-access-heading h2 {
          margin: 12px 0;
          font-size: 32px;
          color: #2b2b21;
        }

        .admin-access-heading p {
          color: #77776c;
          line-height: 1.7;
        }

        .admin-access-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 22px;
        }

        .admin-access-card {
          display: flex;
          flex-direction: column;
          min-height: 180px;
          padding: 25px;
          box-sizing: border-box;
          border: 1px solid #ded8ca;
          border-radius: 12px;
          background: #fffdf8;
          text-decoration: none;
          transition: .2s ease;
        }

        .admin-access-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 8px 22px rgba(0,0,0,.08);
          border-color: #d9a621;
        }

        .admin-access-card > svg {
          color: #d9a621;
        }

        .admin-access-card h3 {
          margin: 15px 0 8px;
          color: #2b2b21;
          font-size: 19px;
        }

        .admin-access-card p {
          margin: 0 0 18px;
          color: #77776c;
          font-size: 14px;
          line-height: 1.7;
        }

        .admin-access-card span {
          display: flex;
          align-items: center;
          gap: 7px;
          margin-top: auto;
          color: #b48712;
          font-size: 13px;
          font-weight: 700;
        }

        .admin-access-back {
          margin-top: 30px;
        }

        @media (max-width: 600px) {
          .admin-access-grid {
            grid-template-columns: 1fr;
          }

          .admin-access-heading h2 {
            font-size: 26px;
          }
        }
      `}</style>
    </Shell>
  );
}
