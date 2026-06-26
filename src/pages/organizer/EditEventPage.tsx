import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ListTree, Users2 } from "lucide-react";
import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { Card } from "../../components/common/Card";
import { Button } from "../../components/common/Button";
import { Loader } from "../../components/common/Loader";
import { EventForm, type EventFormValues } from "../../components/event/EventForm";
import { eventService } from "../../services/event.service";
import { useToast } from "../../context/ToastContext";
import { getApiErrorMessage } from "../../lib/api";
import { isoToLocalInput } from "../../utils/date";
import type { EventDTO, UpdateEventRequest } from "../../types";

export default function EditEventPage() {
  const { id } = useParams<{ id: string }>();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [event, setEvent] = useState<EventDTO | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!id) return;
    eventService
      .getById(id)
      .then(setEvent)
      .catch(() => showToast(getApiErrorMessage(undefined, "Couldn't load this event."), "error"))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleSubmit = async (values: EventFormValues) => {
    if (!id) return;
    setSubmitting(true);
    const payload: UpdateEventRequest = {
      title: values.title,
      description: values.description || undefined,
      location: values.location,
      dateTime: values.dateTime,
      capacity: values.capacity ? Number(values.capacity) : undefined,
      status: values.status,
    };
    try {
      const updated = await eventService.update(id, payload);
      setEvent(updated);
      showToast("Event updated.", "success");
      navigate("/organizer/events");
    } catch (err) {
      showToast(getApiErrorMessage(err, "Couldn't update the event."), "error");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <DashboardLayout><Loader label="Loading event…" /></DashboardLayout>;
  if (!event) return <DashboardLayout><p className="text-text-secondary">Event not found.</p></DashboardLayout>;

  return (
    <DashboardLayout>
      <div className="flex items-start justify-between gap-4 flex-wrap mb-6">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-text">Edit event</h1>
          <p className="text-text-secondary mt-1">{event.title}</p>
        </div>
        <div className="flex gap-2">
          <Link to={`/organizer/events/${event.id}/schedules`}>
            <Button variant="secondary" size="sm" leftIcon={<ListTree size={15} />}>
              Schedule
            </Button>
          </Link>
          <Link to={`/organizer/events/${event.id}/attendees`}>
            <Button variant="secondary" size="sm" leftIcon={<Users2 size={15} />}>
              Attendees
            </Button>
          </Link>
        </div>
      </div>
      <Card className="p-6 sm:p-8 max-w-2xl">
        <EventForm
          defaultValues={{
            title: event.title,
            description: event.description ?? "",
            location: event.location,
            dateTime: isoToLocalInput(event.dateTime),
            capacity: event.capacity?.toString() ?? "",
            status: event.status,
          }}
          onSubmit={handleSubmit}
          submitting={submitting}
          submitLabel="Save changes"
        />
      </Card>
    </DashboardLayout>
  );
}
