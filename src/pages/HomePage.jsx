
import { Link } from "react-router-dom";
import { ArrowRight, Leaf, ShieldCheck } from "lucide-react";
import Shell from "../components/Shell";

export default function HomePage() {
  return (
    <Shell>
      <main>

        {/* ========================================
            HERO SECTION
        ======================================== */}

        <section
          className="relative flex min-h-[620px] items-center px-[10%] py-[95px] text-scout-surface max-md:min-h-0 max-md:px-[7%] max-md:py-[58px] max-md:pb-[240px]"
          style={{
            backgroundImage:
              "linear-gradient(90deg,rgba(20,26,20,.96),rgba(43,43,33,.83) 55%,rgba(49,59,52,.3)), url('https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=2000&q=85')",
            backgroundPosition: "center 53%",
            backgroundSize: "cover"
          }}
        >

          {/* HERO CONTENT */}

          <div className="relative z-10 w-full max-w-[750px] md:max-w-[65%]">

            <span className="flex items-center gap-2 text-xs font-bold tracking-[2.5px] text-scout-accent sm:text-sm">

              <Leaf size={18} className="shrink-0" />

              G.L.G.M.C.T ADVENTURE STARTS HERE

            </span>

            {/* MAIN TITLE */}

            <h1 className="my-7 font-serif text-[clamp(32px,4vw,58px)] font-bold leading-[1.15] text-scout-surface">

              G.L.GALAPPATHTHI MEMORIAL CHALLENGE TROPHY

            </h1>

            {/* DESCRIPTION */}

            <p className="max-w-[580px] text-lg leading-[1.8] text-[#d7cdbd] max-md:text-base">

              A place for schools to register their Scout Hike groups
              and prepare for the next great adventure.

            </p>

            {/* ADMINISTRATOR ACCESS */}

            <div className="mt-9 flex items-center gap-6 max-md:flex-col max-md:items-stretch">

              <Link
                to="/admin/access"
                className="inline-flex items-center justify-center gap-3 rounded-lg bg-scout-accent px-6 py-4 text-base font-semibold text-scout-secondary transition-all duration-200 hover:bg-[#e8b83b]"
              >

                <ShieldCheck size={21} />

                Administrator Access

                <ArrowRight size={19} />

              </Link>

            </div>

            {/* REGISTRATION STATUS */}

            <div className="mt-14 flex items-center gap-3 text-sm tracking-wide text-[#d7cdbd] max-md:mt-8">

              <span className="relative flex h-3 w-3 shrink-0">

                <span className="absolute inset-0 animate-ping rounded-full bg-scout-accent opacity-60 motion-reduce:animate-none" />

                <span className="relative h-3 w-3 rounded-full bg-scout-accent" />

              </span>

              Registration portal is open

            </div>

          </div>

          {/* ========================================
              ENLARGED SCHOOL LOGO
          ======================================== */}

          <div className="
            absolute bottom-14 right-[8%]
            flex h-[250px] w-[250px]
            shrink-0 items-center justify-center
            rounded-full
            border border-scout-accent/60
            bg-scout-primary/15
            backdrop-blur-sm
            max-lg:h-[190px]
            max-lg:w-[190px]
            max-md:bottom-8
            max-md:right-1/2
            max-md:h-[180px]
            max-md:w-[180px]
            max-md:translate-x-1/2
          ">

            <img
              src="/school-logo.png"
              alt="School Logo"
              className="
                h-[220px] w-[220px]
                object-contain
                drop-shadow-lg
                max-lg:h-[160px]
                max-lg:w-[160px]
                max-md:h-[130px]
                max-md:w-[130px]
              "
            />

          </div>

        </section>

        {/* ========================================
            THE JOURNEY BEGINS
        ======================================== */}

        <section className="
          grid grid-cols-2 items-end
          gap-[8%]
          px-[10%] py-[85px]
          max-md:grid-cols-1
          max-md:gap-6
          max-md:px-[7%]
          max-md:py-14
        ">

          <div>

            <span className="flex items-center gap-2 text-xs font-bold tracking-[3px] text-scout-golden sm:text-sm">

              THE JOURNEY BEGINS

            </span>

            <h2 className="
              mt-5
              font-serif
              text-[56px]
              leading-[1.15]
              text-scout-primary
              max-lg:text-[48px]
              max-md:text-[40px]
            ">

              One trail.

              <br />

              <em className="text-scout-golden">

                A thousand stories.

              </em>

            </h2>

          </div>

          {/* JOURNEY DESCRIPTION */}

          <p className="
            mb-1
            max-w-[600px]
            text-lg
            leading-[1.9]
            text-scout-muted
            max-md:text-base
          ">

            Each school creates one account and registers its Scout
            Hike group. The programme team manages registrations
            through the administration dashboard.

          </p>

        </section>

        {/* ========================================
            REGISTRATION STEPS
        ======================================== */}

        <section className="
          grid grid-cols-3
          gap-[35px]
          px-[10%]
          pb-[90px]
          max-md:grid-cols-1
          max-md:gap-8
          max-md:px-[7%]
          max-md:pb-14
        ">

          {[
            [
              "01",
              "Register your school",
              "Create one account using your school name and email."
            ],
            [
              "02",
              "Add group details",
              "Enter participant numbers and guardian information."
            ],
            [
              "03",
              "Stay organised",
              "Update your school's registration whenever needed."
            ]
          ].map(([number, title, copy]) => (

            <article
              key={number}
              className="border-t border-scout-border pt-7"
            >

              {/* STEP NUMBER */}

              <span className="text-sm font-semibold tracking-[2px] text-scout-golden">

                {number}

              </span>

              {/* STEP TITLE */}

              <h3 className="my-5 font-serif text-[28px] font-semibold leading-tight text-scout-primary max-md:text-2xl">

                {title}

              </h3>

              {/* STEP DESCRIPTION */}

              <p className="max-w-[360px] text-base leading-[1.8] text-scout-muted">

                {copy}

              </p>

            </article>

          ))}

        </section>

      </main>
    </Shell>
  );
}
