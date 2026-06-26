import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Modal } from "../common/Modal";
import { Input, Select, Textarea } from "../common/Input";
import { Button } from "../common/Button";
import { userService } from "../../services/user.service";
import { eventService } from "../../services/event.service";
import { useToast } from "../../context/ToastContext";
import { getApiErrorMessage } from "../../lib/api";
import type { CreateEventForOrganizerRequest, EventStatus, UserDTO } from "../../types";

interface FormValues {
  organizerId: string;
  title: string;
  description: string;
  location: string;
  dateTime: string;
  capacity: string;
  status: EventStatus;
}

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onCreated: () => void;
}

export function CreateOfficialEventModal({ isOpen, onClose, onCreated }: Props) {
  const { showToast } = useToast();
  const [organizers, setOrganizers] = useState<UserDTO[]>([]);
  const [loadingOrganizers, setLoadingOrganizers] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    defaultValues: { status: "DRAFT" },
  });

  useEffect(() => {
    if (!isOpen) return;
    setLoadingOrganizers(true);
    // No dedicated "list organizers" endpoint — page through admin users and filter client-side.
    userService
      .listAll(0, 100)
      .then((res) => setOrganizers(res.content.filter((u) => u.role === "ORGANIZER")))
      .catch(() => setOrganizers([]))
      .finally(() => setLoadingOrganizers(false));
  }, [isOpen]);

  const onSubmit = async (values: FormValues) => {
    setSubmitting(true);
    const payload: CreateEventForOrganizerRequest = {
      organizerId: Number(values.organizerId),
      title: values.title,
      description: values.description || undefined,
      location: values.location,
      dateTime: values.dateTime,
      capacity: values.capacity ? Number(values.capacity) : undefined,
      status: values.status,
    };
    try {
      await eventService.createForOrganizer(payload);
      showToast("Event created for organizer.", "success");
      reset();
      onCreated();
    } catch (err) {
      showToast(getApiErrorMessage(err, "Couldn't create this event."), "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Create official event" maxWidth="max-w-xl">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Select
          label="Organizer"
          error={errors.organizerId?.message}
          disabled={loadingOrganizers}
          {...register("organizerId", { required: "Choose an organizer" })}
        >
          <option value="">
            {loadingOrganizers ? "Loading organizers…" : "Select an organizer…"}
          </option>
          {organizers.map((o) => (
            <option key={o.id} value={o.id}>
              {o.name} ({o.email})
            </option>
          ))}
        </Select>
        {!loadingOrganizers && organizers.length === 0 && (
          <p className="text-xs text-text-secondary/70">
            No users with the Organizer role yet. Approve an organizer request or promote a user
            from the Users page first.
          </p>
        )}

        <Input
          label="Title"
          error={errors.title?.message}
          {...register("title", { required: "Title is required", maxLength: { value: 200, message: "Too long" } })}
        />
        <Textarea label="Description" rows={3} {...register("description")} />
        <Input
          label="Location"
          error={errors.location?.message}
          {...register("location", { required: "Location is required" })}
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Date & time"
            type="datetime-local"
            error={errors.dateTime?.message}
            {...register("dateTime", { required: "Date and time are required" })}
          />
          <Input label="Capacity" type="number" min={1} {...register("capacity")} />
        </div>
        <Select label="Status" {...register("status")}>
          <option value="DRAFT">Draft</option>
          <option value="PUBLISHED">Published</option>
          <option value="CANCELLED">Cancelled</option>
        </Select>

        <Button type="submit" fullWidth isLoading={submitting}>
          Create event
        </Button>
      </form>
    </Modal>
  );
}
