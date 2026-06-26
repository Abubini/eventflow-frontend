import { Link } from "react-router-dom";
import { Pencil, Trash2, Users2, ListTree, UserCheck } from "lucide-react";
import { Card } from "../common/Card";
import { Button } from "../common/Button";
import { Badge } from "../common/Badge";
import { EmptyState } from "../common/EmptyState";
import { eventStatusBadge } from "../../utils/badges";
import { formatEventDateTime, formatShortDate } from "../../utils/date";
import type { EventDTO } from "../../types";


interface EventsTableProps {
  events: EventDTO[];
  emptyTitle: string;
  emptyDescription?: string;
  emptyIcon?: React.ReactNode;
  showOrganizerColumn?: boolean;
  onDelete: (event: EventDTO) => void;
}

export function EventsTable({
  events,
  emptyTitle,
  emptyDescription,
  emptyIcon,
  showOrganizerColumn = true,
  onDelete,
}: EventsTableProps) {
  if (events.length === 0) {
    return <EmptyState icon={emptyIcon} title={emptyTitle} description={emptyDescription} />;
  }

  return (
    <Card className="overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-left text-text-secondary text-xs uppercase tracking-wide">
              <th className="px-5 py-3 font-medium">Event</th>
              {showOrganizerColumn && <th className="px-5 py-3 font-medium">Organizer</th>}
              <th className="px-5 py-3 font-medium">Date &amp; location</th>
              <th className="px-5 py-3 font-medium">Capacity</th>
              <th className="px-5 py-3 font-medium">Status</th>
              <th className="px-5 py-3 font-medium">Created</th>
              <th className="px-5 py-3 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {events.map((event) => {
              const badge = eventStatusBadge(event.status);
              const full = event.capacity != null && event.registeredCount >= event.capacity;
              return (
                <tr key={event.id} className="border-b border-border last:border-0 hover:bg-white/[0.02] align-top">
                  <td className="px-5 py-3 max-w-[220px]">
                    <p className="text-text font-medium truncate">{event.title}</p>
                    {event.description && (
                      <p className="text-xs text-text-secondary/70 truncate mt-0.5">{event.description}</p>
                    )}
                  </td>
                  {showOrganizerColumn && (
                    <td className="px-5 py-3 text-text-secondary">
                      <p className="text-text">{event.createdBy?.name ?? "Unknown"}</p>
                      <p className="text-xs text-text-secondary/70">{event.createdBy?.email}</p>
                    </td>
                  )}
                  <td className="px-5 py-3 text-text-secondary whitespace-nowrap">
                    <p>{formatEventDateTime(event.dateTime)}</p>
                    <p className="text-xs text-text-secondary/70">{event.location}</p>
                  </td>
                  <td className="px-5 py-3 text-text-secondary whitespace-nowrap">
                    <span className="flex items-center gap-1.5">
                      <Users2 size={13} />
                      {event.capacity != null ? `${event.registeredCount}/${event.capacity}` : `${event.registeredCount} (open)`}
                    </span>
                    {full && <span className="text-xs text-gold font-medium">Sold out</span>}
                  </td>
                  <td className="px-5 py-3">
                    <Badge label={badge.label} className={badge.className} />
                  </td>
                  <td className="px-5 py-3 text-text-secondary whitespace-nowrap">
                    {formatShortDate(event.createdAt)}
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2 justify-end">
                      <Link to={`/organizer/events/${event.id}/schedules`}>
                      <Button size="sm" variant="ghost" leftIcon={<ListTree size={14} />}>
                        Schedule
                      </Button>
                    </Link>
                    <Link to={`/organizer/events/${event.id}/attendees`}>
                      <Button size="sm" variant="ghost" leftIcon={<UserCheck size={14} />}>
                        Attendees
                      </Button>
                    </Link>
                      <Link to={`/organizer/events/${event.id}/edit`}>
                        <Button size="sm" variant="secondary" leftIcon={<Pencil size={14} />}>
                          Edit
                        </Button>
                      </Link>
                      <Button
                        size="sm"
                        variant="danger"
                        leftIcon={<Trash2 size={14} />}
                        onClick={() => onDelete(event)}
                      >
                        Delete
                      </Button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Card>
  );
}