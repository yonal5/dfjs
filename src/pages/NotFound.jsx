import { Link } from "react-router-dom";
import { Home, Compass } from "lucide-react";
import Shell from "../components/Shell";

export default function NotFound() {
  return (
    <Shell>
      <main className="flex min-h-[65vh] flex-col items-center justify-center bg-scout-primary px-5 py-12 text-center text-scout-surface">
        <Compass size={55} />
        <h1 className="my-2 font-serif text-[clamp(80px,15vw,150px)] text-scout-accent">
          404
        </h1>
        <h2 className="mb-3 text-[28px] font-semibold">
          Oops! Lost your trail?
        </h2>
        <p className="mb-7 max-w-[450px] leading-7">
          The page you're looking for doesn't exist or may have moved. Let's get
          you back to the adventure.
        </p>

        <Link className="inline-flex items-center justify-center gap-3 rounded-sm bg-scout-accent px-5 py-3 text-sm font-semibold text-scout-secondary" to="/">
          <Home size={18} /> Back to Home
        </Link>
      </main>
    </Shell>
  );
}
