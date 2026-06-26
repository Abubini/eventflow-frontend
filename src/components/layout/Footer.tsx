import { Link } from "react-router-dom";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="border-t border-border bg-navbar mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
        <div className="space-y-2">
          <Logo />
          <p className="text-sm text-text-secondary max-w-xs">
            Find, host, and check in to events without the spreadsheet chaos.
          </p>
        </div>
        <nav className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-text-secondary">
          <Link to="/events" className="hover:text-text transition-colors">
            Browse Events
          </Link>
          <Link to="/become-organizer" className="hover:text-text transition-colors">
            Become an Organizer
          </Link>
          <Link to="/login" className="hover:text-text transition-colors">
            Log in
          </Link>
        </nav>
      </div>
      <div className="border-t border-border py-4">
        <p className="text-center text-xs text-text-secondary/60">
          © {new Date().getFullYear()} EventFlow. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
