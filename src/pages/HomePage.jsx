import { Link } from "react-router-dom";
import { ArrowRight, Leaf, ShieldCheck } from "lucide-react";
import Shell from "../components/Shell";

export default function HomePage() {
  return (
    <Shell>
      <main>
        <section
          className="relative flex min-h-[560px] items-center px-[10%] py-[95px] text-scout-surface max-md:px-[7%] max-md:py-[58px] max-md:pb-[145px]"
          style={{
            backgroundImage:
              "linear-gradient(90deg,rgba(20,26,20,.96),rgba(43,43,33,.83) 55%,rgba(49,59,52,.3)), url('https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=2000&q=85')",
            backgroundPosition: "center 53%",
            backgroundSize: "cover"
          }}
        >
          <div className="max-w-[600px]">
            <span className="flex items-center gap-2 text-[10px] font-bold tracking-[2.5px] text-scout-accent">
              <Leaf size={14} /> G.L.G.M.C.T ADVENTURE STARTS HERE
            </span>

            <h1 className="my-6 font-serif text-[clamp(29px,3vw,38px)] leading-[1.2] text-scout-surface">
              G.L.GALAPPATHTHI MEMORIAL CHALLENGE TROPHY
            </h1>

            <p className="max-w-[450px] text-[15px] leading-[1.8] text-[#d7cdbd]">
              A place for schools to register their Scout Hike groups and prepare for the next great adventure.
            </p>

            <div className="mt-8 flex items-center gap-6 max-md:flex-col max-md:items-stretch">
              <Link className="inline-flex items-center justify-center gap-3 rounded-sm bg-scout-surface px-5 py-4 text-[13px] font-semibold text-scout-secondary transition hover:-translate-y-0.5" to="/register">
                Register to Start HIKING <ArrowRight size={17} />
              </Link>

              <Link className="w-fit border-b border-scout-golden pb-1 text-xs text-scout-surface" to="/login">
                Already registered? Sign in
              </Link>
            </div>

            <div className="mt-14 flex items-center gap-2 text-[11px] tracking-wide text-[#d7cdbd] max-md:mt-7">
              <span className="h-2 w-2 rounded-full bg-scout-accent" /> Registration portal is open
            </div>
          </div>

          <div className="absolute bottom-14 right-[11%] flex h-[125px] w-[125px] shrink-0 items-center justify-center rounded-full border border-scout-accent/60 max-md:bottom-5 max-md:right-[6%] max-md:h-[100px] max-md:w-[100px]">
            <img src="/school-logo.png" alt="School Logo" className="h-20 w-20 object-contain max-md:h-14 max-md:w-14" />
          </div>
        </section>

        <section className="grid grid-cols-2 items-end gap-[8%] px-[10%] py-[85px] max-md:grid-cols-1 max-md:px-[7%] max-md:py-12">
          <div>
            <span className="flex items-center gap-2 text-[10px] font-bold tracking-[2.5px] text-scout-golden">THE JOURNEY BEGINS</span>
            <h2 className="mt-4 font-serif text-[43px] leading-[1.15] max-md:text-[37px]">One trail.<br /><em className="text-scout-golden">A thousand stories.</em></h2>
          </div>
          <p className="mb-1 max-w-[480px] text-[14px] leading-[1.9] text-scout-muted">
            Each school creates one account and registers its Scout Hike group. The programme team manages registrations through the administration dashboard.
          </p>
        </section>

        <section className="grid grid-cols-3 gap-[35px] px-[10%] pb-[90px] max-md:grid-cols-1 max-md:px-[7%] max-md:pb-12">
          { [
            ["01", "Register your school", "Create one account using your school name and email."],
            ["02", "Add group details", "Enter participant numbers and guardian information."],
            ["03", "Stay organised", "Update your school's registration whenever needed."]
          ].map(([number, title, copy]) => (
            <article key={number} className="border-t border-scout-border pt-5">
              <span className="text-[10px] tracking-[2px] text-scout-golden">{number}</span>
              <h3 className="my-4 font-serif text-xl font-semibold">{title}</h3>
              <p className="max-w-[260px] text-xs leading-[1.8] text-scout-muted">{copy}</p>
            </article>
          ))}

          <section className="col-span-full mt-2 flex justify-end border-t border-scout-border pt-5">
            <Link to="/admin/access" className="inline-flex items-center gap-3 rounded-sm bg-scout-accent px-5 py-3 text-sm font-semibold text-scout-secondary">
              <ShieldCheck size={17} /> Administrator Access <ArrowRight size={16} />
            </Link>
          </section>
        </section>
      </main>
    </Shell>
  );
}
