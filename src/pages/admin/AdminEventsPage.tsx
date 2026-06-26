import { useEffect, useMemo, useState } from "react";
import { Search, Plus, CalendarDays, Building2 } from "lucide-react";
import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { Input } from "../../components/common/Input";
import { Select } from "../../components/common/Input";
import { Button } from "../../components/common/Button";
import { Loader } from "../../components/common/Loader";
import { Modal } from "../../components/common/Modal";
import { EventsTable } from "../../components/admin/EventsTable";
import { eventService } from "../../services/event.service";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { getApiErrorMessage } from "../../lib/api";
import type { EventDTO, EventStatus } from "../../types";
import { CreateOfficialEventModal } from "../../components/admin/CreateOfficialEventModal";

function applyEventFilters(list: EventDTO[], query: string, statusFilter: EventStatus | ""): EventDTO[] {
  let result = list;
  if (statusFilter) result = result.filter((e) => e.status === statusFilter);
  if (query.trim()) {
    const q = query.toLowerCase();
    result = result.filter(
      (e) =>
        e.title.toLowerCase().includes(q) ||
        e.location.toLowerCase().includes(q) ||
        e.createdBy?.name?.toLowerCase().includes(q) ||
        e.createdBy?.email?.toLowerCase().includes(q)
    );
  }
  return [...result].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
}

export default function AdminEventsPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [myEvents, setMyEvents] = useState<EventDTO[]>([]);
  const [otherEvents, setOtherEvents] = useState<EventDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<EventStatus | "">("");
  const [deleteTarget, setDeleteTarget] = useState<EventDTO | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);

  const load = () => {
    setLoading(true);
    Promise.all([
      eventService.getMine(0, 200).catch(() => ({ content: [] as EventDTO[] })),
      eventService.searchAllStatuses().catch(() => [] as EventDTO[]),
    ])
      .then(([mineRes, all]) => {
        setMyEvents(mineRes.content);
        setOtherEvents(all.filter((e) => e.createdBy?.id !== user?.id));
      })
      .catch(() => showToast(getApiErrorMessage(undefined, "Couldn't load events."), "error"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  const filteredMine = useMemo(
    () => applyEventFilters(myEvents, query, statusFilter),
    [myEvents, query, statusFilter]
  );
  const filteredOthers = useMemo(
    () => applyEventFilters(otherEvents, query, statusFilter),
    [otherEvents, query, statusFilter]
  );

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await eventService.remove(deleteTarget.id);
      showToast("Event deleted.", "success");
      setMyEvents((prev) => prev.filter((e) => e.id !== deleteTarget.id));
      setOtherEvents((prev) => prev.filter((e) => e.id !== deleteTarget.id));
      setDeleteTarget(null);
    } catch (err) {
      showToast(getApiErrorMessage(err, "Couldn't delete this event."), "error");
    } finally {
      setDeleting(false);
    }
  };

  const hasFilter = !!(query || statusFilter);

  return (
    <DashboardLayout>
      <div className="flex items-start justify-between gap-4 flex-wrap mb-8">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-text">All events</h1>
          <p className="text-text-secondary mt-1">View and manage every event on the platform.</p>
        </div>
        <Button leftIcon={<Plus size={16} />} onClick={() => setCreateOpen(true)}>
          Create official event
        </Button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-8">
        <div className="flex-1 max-w-sm">
          <Input
            placeholder="Search by title, location, or organizer…"
            leftIcon={<Search size={16} />}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <div className="w-full sm:w-48">
          <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as EventStatus | "")}>
            <option value="">All statuses</option>
            <option value="DRAFT">Draft</option>
            <option value="PUBLISHED">Published</option>
            <option value="CANCELLED">Cancelled</option>
          </Select>
        </div>
      </div>

      {loading ? (
        <Loader label="Loading events…" />
      ) : (
        <div className="space-y-10">
          <section>
            <h2 className="font-display text-lg font-semibold text-text mb-1">Events you've created</h2>
            <p className="text-sm text-text-secondary mb-4">
              Events posted directly under your account.
            </p>
            <EventsTable
              events={filteredMine}
              showOrganizerColumn={false}
              emptyIcon={<CalendarDays size={36} />}
              emptyTitle={hasFilter ? "No matching events" : "You haven't created any events"}
              emptyDescription={
                hasFilter
                  ? "Try a different search term or filter."
                  : "Use \"Create official event\" or the organizer area to post one."
              }
              onDelete={setDeleteTarget}
            />
          </section>

          <section>
            <h2 className="font-display text-lg font-semibold text-text mb-1">
              Events from other organizers
            </h2>
            <p className="text-sm text-text-secondary mb-4">
              Every event posted by any other organizer on the platform.
            </p>
            <EventsTable
              events={filteredOthers}
              emptyIcon={<Building2 size={36} />}
              emptyTitle={hasFilter ? "No matching events" : "No events from other organizers yet"}
              emptyDescription={hasFilter ? "Try a different search term or filter." : undefined}
              onDelete={setDeleteTarget}
            />
          </section>
        </div>
      )}

      <Modal isOpen={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Delete event">
        <p className="text-sm text-text-secondary mb-6">
          Are you sure you want to delete{" "}
          <span className="text-text font-medium">{deleteTarget?.title}</span>? This can't be undone.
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

      <CreateOfficialEventModal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreated={() => {
          setCreateOpen(false);
          load();
        }}
      />
    </DashboardLayout>
  );
}