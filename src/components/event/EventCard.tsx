import { Link } from "react-router-dom";
import { CalendarDays, MapPin, Users } from "lucide-react";
import type { EventDTO } from "../../types";
import { formatEventDate, formatEventTime } from "../../utils/date";
import { Badge } from "../common/Badge";
import { eventStatusBadge } from "../../utils/badges";

export function EventCard({ event, showStatus = false }: { event: EventDTO; showStatus?: boolean }) {
  const full = event.capacity != null && event.registeredCount >= event.capacity;
  const badge = eventStatusBadge(event.status);

  return (
    <Link
      to={`/events/${event.id}`}
      className="group block rounded-2xl border border-border bg-card overflow-hidden hover:border-gold/40 hover:-translate-y-0.5 transition-all duration-200"
    >
      {/* Date block — stamped ticket corner */}
      <div className="flex">
        <div className="w-20 sm:w-24 shrink-0 bg-bg/60 flex flex-col items-center justify-center py-5 border-r border-border relative">
          <span className="text-xs uppercase tracking-wider text-gold font-semibold">
            {formatEventDate(event.dateTime).split(",")[0]}
          </span>
          <span className="font-display text-2xl font-bold text-text mt-0.5">
            {formatEventDate(event.dateTime).split(" ")[2]?.replace(",", "")}
          </span>
          <span className="text-[11px] text-text-secondary uppercase tracking-wide">
            {formatEventDate(event.dateTime).split(" ")[1]}
          </span>
          {/* perforation notches */}
          <span className="absolute -right-[9px] top-1/2 -translate-y-1/2 w-[18px] h-[18px] rounded-full bg-bg" />
        </div>

        <div className="flex-1 p-4 sm:p-5 min-w-0">
          <div className="flex items-start justify-between gap-2 mb-2">
            <h3 className="font-display font-semibold text-base sm:text-lg text-text leading-snug line-clamp-2 group-hover:text-gold transition-colors">
              {event.title}
            </h3>
            {showStatus && <Badge label={badge.label} className={badge.className} />}
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm text-text-secondary mb-3">
            <span className="flex items-center gap-1.5">
              <CalendarDays size={14} className="text-gold/70" />
              {formatEventTime(event.dateTime)}
            </span>
            <span className="flex items-center gap-1.5 truncate">
              <MapPin size={14} className="text-gold/70 shrink-0" />
              <span className="truncate">{event.location}</span>
            </span>
          </div>

          {event.description && (
            <p className="text-sm text-text-secondary/80 line-clamp-2 mb-3">{event.description}</p>
          )}

          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-xs text-text-secondary">
              <Users size={13} />
              {event.capacity != null
                ? `${event.registeredCount}/${event.capacity} registered`
                : `${event.registeredCount} registered`}
            </span>
            {full && (
              <span className="text-xs font-semibold text-gold uppercase tracking-wide">Sold out</span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
