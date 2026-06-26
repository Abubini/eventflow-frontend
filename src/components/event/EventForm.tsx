import { useForm } from "react-hook-form";
import { Input, Textarea, Select } from "../common/Input";
import { Button } from "../common/Button";
import type { EventStatus } from "../../types";

export interface EventFormValues {
  title: string;
  description: string;
  location: string;
  dateTime: string; // datetime-local value
  capacity: string; // kept as string for the input, parsed before submit
  status: EventStatus;
}

interface EventFormProps {
  defaultValues?: Partial<EventFormValues>;
  onSubmit: (values: EventFormValues) => Promise<void> | void;
  submitting?: boolean;
  submitLabel?: string;
}

export function EventForm({ defaultValues, onSubmit, submitting, submitLabel = "Save event" }: EventFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<EventFormValues>({
    defaultValues: {
      title: "",
      description: "",
      location: "",
      dateTime: "",
      capacity: "",
      status: "DRAFT",
      ...defaultValues,
    },
  });

  return (
    <form onSubmit={handleSubmit((values) => onSubmit(values))} className="space-y-5">
      <Input
        label="Title"
        placeholder="Annual Tech Summit 2026"
        error={errors.title?.message}
        {...register("title", { required: "Title is required", maxLength: { value: 200, message: "Title is too long" } })}
      />
      <Textarea
        label="Description"
        placeholder="What's this event about?"
        rows={4}
        error={errors.description?.message}
        {...register("description", { maxLength: { value: 2000, message: "Description is too long" } })}
      />
      <Input
        label="Location"
        placeholder="Addis Ababa Exhibition Center"
        error={errors.location?.message}
        {...register("location", { required: "Location is required", maxLength: { value: 300, message: "Too long" } })}
      />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <Input
          label="Date & time"
          type="datetime-local"
          error={errors.dateTime?.message}
          {...register("dateTime", { required: "Date and time are required" })}
        />
        <Input
          label="Capacity"
          type="number"
          min={1}
          placeholder="Leave blank for unlimited"
          error={errors.capacity?.message}
          {...register("capacity", {
            min: { value: 1, message: "Capacity must be at least 1" },
          })}
        />
      </div>
      <Select label="Status" error={errors.status?.message} {...register("status")}>
        <option value="DRAFT">Draft — not visible to attendees</option>
        <option value="PUBLISHED">Published — open for registration</option>
        <option value="CANCELLED">Cancelled</option>
      </Select>

      <Button type="submit" isLoading={submitting}>
        {submitLabel}
      </Button>
    </form>
  );
}
