import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { BackToSite, DashboardLayout } from "../../components/layout/DashboardLayout";
import { Card } from "../../components/common/Card";
import { EventForm, type EventFormValues } from "../../components/event/EventForm";
import { eventService } from "../../services/event.service";
import { useToast } from "../../context/ToastContext";
import { getApiErrorMessage } from "../../lib/api";
import type { CreateEventRequest } from "../../types";

export default function CreateEventPage() {
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (values: EventFormValues) => {
    setSubmitting(true);
    const payload: CreateEventRequest = {
      title: values.title,
      description: values.description || undefined,
      location: values.location,
      dateTime: values.dateTime,
      capacity: values.capacity ? Number(values.capacity) : undefined,
      status: values.status,
    };
    try {
      const event = await eventService.create(payload);
      showToast("Event created.", "success");
      navigate(`/organizer/events/${event.id}/edit`);
    } catch (err) {
      showToast(getApiErrorMessage(err, "Couldn't create the event."), "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="mb-6">
        <BackToSite />
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-text mt-2">Create event</h1>
        <p className="text-text-secondary mt-1">
          Events stay as a draft until you set their status to published.
        </p>
      </div>
      <Card className="p-6 sm:p-8 max-w-2xl">
        <EventForm onSubmit={handleSubmit} submitting={submitting} submitLabel="Create event" />
      </Card>
    </DashboardLayout>
  );
}
