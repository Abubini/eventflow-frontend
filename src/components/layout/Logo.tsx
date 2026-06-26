import { Link } from "react-router-dom";

export function Logo({ to = "/" }: { to?: string }) {
  return (
    <Link to={to} className="flex items-center gap-2 group" aria-label="EventFlow home">
      <span className="relative w-8 h-8 rounded-lg bg-gold flex items-center justify-center shrink-0 overflow-hidden">
        <span className="absolute inset-0 ticket-perf" style={{ top: "50%", height: "1px" }} />
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="relative z-10">
          <path
            d="M2 6.5C2 5.67 2.67 5 3.5 5h9c.83 0 1.5.67 1.5 1.5v.5a1.5 1.5 0 000 3v.5c0 .83-.67 1.5-1.5 1.5h-9A1.5 1.5 0 012 11v-.5a1.5 1.5 0 000-3v-.5z"
            fill="#1a1410"
          />
        </svg>
      </span>
      <span className="font-display font-bold text-lg tracking-tight text-text group-hover:text-gold transition-colors">
        EventFlow
      </span>
    </Link>
  );
}
