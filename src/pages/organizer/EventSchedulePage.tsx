import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { Plus, Clock } from "lucide-react";
import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { Card } from "../../components/common/Card";
import { Input } from "../../components/common/Input";
import { Textarea } from "../../components/common/Input";
import { Button } from "../../components/common/Button";
import { Loader } from "../../components/common/Loader";
import { EmptyState } from "../../components/common/EmptyState";
import { Modal } from "../../components/common/Modal";
import { eventService } from "../../services/event.service";
import { useToast } from "../../context/ToastContext";
import { getApiErrorMessage } from "../../lib/api";
import { formatEventDateTime } from "../../utils/date";
import type { CreateScheduleRequest, EventDTO, ScheduleDTO } from "../../types";

interface ScheduleFormValues {
  sessionTitle: string;
  description: string;
  startTime: string;
  endTime: string;
}

export default function EventSchedulePage() {
  const { id } = useParams<{ id: string }>();
  const { showToast } = useToast();
  const [event, setEvent] = useState<EventDTO | null>(null);
  const [schedules, setSchedules] = useState<ScheduleDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ScheduleFormValues>();

  const load = () => {
    if (!id) return;
    setLoading(true);
    Promise.all([eventService.getById(id), eventService.getSchedules(id)])
      .then(([ev, sch]) => {
        setEvent(ev);
        setSchedules(sch);
      })
      .catch(() => showToast(getApiErrorMessage(undefined, "Couldn't load the schedule."), "error"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const onSubmit = async (values: ScheduleFormValues) => {
    if (!id) return;
    setSubmitting(true);
    const payload: CreateScheduleRequest = {
      sessionTitle: values.sessionTitle,
      description: values.description || undefined,
      startTime: values.startTime,
      endTime: values.endTime,
    };
    try {
      await eventService.addSchedule(id, payload);
      showToast("Session added.", "success");
      reset();
      setModalOpen(false);
      load();
    } catch (err) {
      showToast(getApiErrorMessage(err, "Couldn't add this session."), "error");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <DashboardLayout><Loader label="Loading schedule…" /></DashboardLayout>;

  return (
    <DashboardLayout>
      <div className="flex items-start justify-between gap-4 flex-wrap mb-8">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-text">Schedule</h1>
          <p className="text-text-secondary mt-1">{event?.title}</p>
        </div>
        <Button leftIcon={<Plus size={16} />} onClick={() => setModalOpen(true)}>
          Add session
        </Button>
      </div>

      {schedules.length === 0 ? (
        <EmptyState
          icon={<Clock size={36} />}
          title="No sessions yet"
          description="Add sessions to build out the schedule attendees will see on the event page."
          action={
            <Button size="sm" leftIcon={<Plus size={15} />} onClick={() => setModalOpen(true)}>
              Add session
            </Button>
          }
        />
      ) : (
        <div className="space-y-3">
          {schedules.map((s) => (
            <Card key={s.id} className="p-4 sm:p-5 flex gap-4">
              <div className="text-xs text-gold font-medium shrink-0 w-32 pt-0.5">
                {formatEventDateTime(s.startTime)}
              </div>
              <div>
                <p className="font-medium text-text text-sm">{s.sessionTitle}</p>
                {s.description && <p className="text-sm text-text-secondary mt-1">{s.description}</p>}
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Add session">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input
            label="Session title"
            placeholder="Opening keynote"
            error={errors.sessionTitle?.message}
            {...register("sessionTitle", { required: "Session title is required" })}
          />
          <Textarea
            label="Description"
            rows={3}
            placeholder="What happens in this session?"
            {...register("description")}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Start time"
              type="datetime-local"
              error={errors.startTime?.message}
              {...register("startTime", { required: "Start time is required" })}
            />
            <Input
              label="End time"
              type="datetime-local"
              error={errors.endTime?.message}
              {...register("endTime", { required: "End time is required" })}
            />
          </div>
          <Button type="submit" isLoading={submitting} fullWidth>
            Add session
          </Button>
        </form>
      </Modal>
    </DashboardLayout>
  );
}
