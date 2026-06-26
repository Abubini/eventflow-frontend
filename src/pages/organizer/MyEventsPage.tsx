import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Pencil, Trash2, Users2, CalendarDays, ListTree } from "lucide-react";
import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { Card } from "../../components/common/Card";
import { Button } from "../../components/common/Button";
import { Badge } from "../../components/common/Badge";
import { Loader } from "../../components/common/Loader";
import { EmptyState } from "../../components/common/EmptyState";
import { Modal } from "../../components/common/Modal";
import { Pagination } from "../../components/common/Pagination";
import { useToast } from "../../context/ToastContext";
import { eventService } from "../../services/event.service";
import { getApiErrorMessage } from "../../lib/api";
import { eventStatusBadge } from "../../utils/badges";
import { formatEventDate } from "../../utils/date";
import type { EventDTO } from "../../types";

export default function MyEventsPage() {
  const { showToast } = useToast();
  const [events, setEvents] = useState<EventDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [deleteTarget, setDeleteTarget] = useState<EventDTO | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadPage = (p: number) => {
    setLoading(true);
    eventService
      .getMine(p, 10)
      .then((res) => {
        setEvents(res.content);
        setTotalPages(res.totalPages);
        setPage(res.number);
      })
      .catch(() => showToast(getApiErrorMessage(undefined, "Couldn't load your events."), "error"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadPage(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await eventService.remove(deleteTarget.id);
      showToast("Event deleted.", "success");
      setDeleteTarget(null);
      loadPage(page);
    } catch (err) {
      showToast(getApiErrorMessage(err, "Couldn't delete this event."), "error");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="flex items-start justify-between gap-4 flex-wrap mb-8">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-text">My events</h1>
          <p className="text-text-secondary mt-1">Create, edit, and manage your events.</p>
        </div>
        <Link to="/organizer/events/new">
          <Button leftIcon={<Plus size={16} />}>Create event</Button>
        </Link>
      </div>

      {loading ? (
        <Loader label="Loading your events…" />
      ) : events.length === 0 ? (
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
        <>
          <div className="space-y-3">
            {events.map((event) => {
              const badge = eventStatusBadge(event.status);
              return (
                <Card key={event.id} className="p-4 sm:p-5 flex items-center justify-between gap-4 flex-wrap">
                  <div className="min-w-0">
                    <p className="font-medium text-text">{event.title}</p>
                    <p className="text-xs text-text-secondary mt-1">
                      {formatEventDate(event.dateTime)} · {event.location}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap shrink-0">
                    <Badge label={badge.label} className={badge.className} />
                    <span className="flex items-center gap-1 text-xs text-text-secondary">
                      <Users2 size={13} />
                      {event.capacity != null ? `${event.registeredCount}/${event.capacity}` : event.registeredCount}
                    </span>
                    <Link to={`/organizer/events/${event.id}/schedules`}>
                      <Button size="sm" variant="ghost" leftIcon={<ListTree size={14} />}>
                        Schedule
                      </Button>
                    </Link>
                    <Link to={`/organizer/events/${event.id}/attendees`}>
                      <Button size="sm" variant="ghost" leftIcon={<Users2 size={14} />}>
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
                      onClick={() => setDeleteTarget(event)}
                    >
                      Delete
                    </Button>
                  </div>
                </Card>
              );
            })}
          </div>
          <Pagination page={page} totalPages={totalPages} onPageChange={loadPage} />
        </>
      )}

      <Modal isOpen={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Delete event">
        <p className="text-sm text-text-secondary mb-6">
          Are you sure you want to delete{" "}
          <span className="text-text font-medium">{deleteTarget?.title}</span>? This permanently
          removes the event and can't be undone.
        </p>
        <div className="flex gap-3 justify-end">
          <Button variant="ghost" onClick={() => setDeleteTarget(null)}>
            Cancel
          </Button>
          <Button variant="danger" isLoading={deleting} onClick={confirmDelete}>
            Delete event
          </Button>
        </div>
      </Modal>
    </DashboardLayout>
  );
}