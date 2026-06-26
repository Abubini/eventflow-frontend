import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CalendarDays, Users2, TrendingUp, Plus, ArrowRight } from "lucide-react";
import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { StatCard } from "../../components/common/StatCard";
import { Card } from "../../components/common/Card";
import { Button } from "../../components/common/Button";
import { Loader } from "../../components/common/Loader";
import { EmptyState } from "../../components/common/EmptyState";
import { Badge } from "../../components/common/Badge";
import { useAuth } from "../../context/AuthContext";
import { eventService } from "../../services/event.service";
import { eventStatusBadge } from "../../utils/badges";
import { formatEventDate } from "../../utils/date";
import type { EventDTO } from "../../types";

export default function OrganizerDashboardPage() {
  const { user } = useAuth();
  const [events, setEvents] = useState<EventDTO[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Dashboard totals need the organizer's full event set, so request a
    // generously large page size in one call rather than paginating here.
    eventService
      .getMine(0, 200)
      .then((res) => setEvents(res.content))
      .catch(() => setEvents([]))
      .finally(() => setLoading(false));
  }, []);

  const totalAttendees = events.reduce((sum, e) => sum + e.registeredCount, 0);
  const upcoming = events.filter((e) => e.status === "PUBLISHED");

  return (
    <DashboardLayout>
      <div className="flex items-start justify-between gap-4 flex-wrap mb-8">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-text">
            Welcome back, {user?.name?.split(" ")[0]}
          </h1>
          <p className="text-text-secondary mt-1">Here's how your events are doing.</p>
        </div>
        <Link to="/organizer/events/new">
          <Button leftIcon={<Plus size={16} />}>Create event</Button>
        </Link>
      </div>

      {loading ? (
        <Loader label="Loading your events…" />
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
            <StatCard label="Total events" value={events.length} icon={<CalendarDays size={20} />} accent />
            <StatCard label="Total attendees" value={totalAttendees} icon={<Users2 size={20} />} />
            <StatCard label="Published & upcoming" value={upcoming.length} icon={<TrendingUp size={20} />} />
          </div>

          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-lg font-semibold text-text">Your events</h2>
            <Link to="/organizer/events" className="text-sm text-gold hover:underline flex items-center gap-1">
              Manage all <ArrowRight size={14} />
            </Link>
          </div>

          {events.length === 0 ? (
            <EmptyState
              icon={<CalendarDays size={36} />}
              title="No events yet"
              description="Create your first event to start accepting registrations."
              action={
                <Link to="/organizer/events/new">
                  <Button size="sm" leftIcon={<Plus size={15} />}>
                    Create event
                  </Button>
                </Link>
              }
            />
          ) : (
            <div className="space-y-3">
              {events.slice(0, 6).map((event) => {
                const badge = eventStatusBadge(event.status);
                return (
                  <Card key={event.id} className="p-4 flex items-center justify-between gap-4 flex-wrap">
                    <div className="min-w-0">
                      <Link
                        to={`/organizer/events/${event.id}/edit`}
                        className="font-medium text-text hover:text-gold transition-colors"
                      >
                        {event.title}
                      </Link>
                      <p className="text-xs text-text-secondary mt-0.5">
                        {formatEventDate(event.dateTime)} ·{" "}
                        {event.capacity != null
                          ? `${event.registeredCount}/${event.capacity} registered`
                          : `${event.registeredCount} registered`}
                      </p>
                    </div>
                    <Badge label={badge.label} className={badge.className} />
                  </Card>
                );
              })}
            </div>
          )}
        </>
      )}
    </DashboardLayout>
  );
}
