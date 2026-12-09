import { Link } from "react-router-dom";
import { pageTitle } from "../../shared/titles.ts";
import { useTitle } from "../lib/use-title.ts";

// Shown for an unknown address, and for a game or event that is no longer stored.
export function NotFound() {
  useTitle(pageTitle("Not found"));
  return (
    <div className="notice">
      <p>This page does not exist, or its game is no longer stored. Games stay on the site for about a week.</p>
      <p>
        <Link to="/">See the latest results</Link>
      </p>
    </div>
  );
}
