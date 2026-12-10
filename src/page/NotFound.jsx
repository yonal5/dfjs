
import { Link } from "react-router-dom";
import { Home, Compass } from "lucide-react";
import Shell from "../components/Shell";

export default function NotFound() {
  return (
    <Shell>
      <main className="not-found">
        <Compass size={55} />
        <h1>404</h1>
        <h2>Oops! Lost your trail?</h2>
        <p>
          The page you're looking for doesn't exist or may have moved.
          Let's get you back to the adventure.
        </p>

        <Link className="button button-green" to="/">
          <Home size={18} /> Back to Home
        </Link>
      </main>
    </Shell>
  );
}
