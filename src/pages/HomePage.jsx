
import { Link } from "react-router-dom";
import { Compass, ArrowRight, Leaf } from "lucide-react";
import Shell from "../components/Shell";
import SchoolLogo from "../components/SchoolLogo";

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
              G.L.GALAPPATHTHI MEMORIAL CHALLENGE TROPHY<br />
         
            </h1>

            <p>
              A place for schools to register their Scout Hike groups
              and prepare for the next great adventure.
            </p>

            <div className="hero-actions">
              <Link className="button button-light" to="/register">
                Register your school <ArrowRight size={17} />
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
            <Compass size={29} />
            <img src="/school-logo.png" alt="" />
            <small>SCOUT SPIRIT · 2027</small>
          </div>
        </section>

        <section className="intro">
          <div>
            <span className="eyebrow dark">THE JOURNEY BEGINS</span>
            <h2>One trail.<br /><em>A thousand stories.</em></h2>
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

