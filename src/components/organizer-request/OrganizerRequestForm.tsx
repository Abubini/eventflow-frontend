import { useState } from "react";
import { useForm } from "react-hook-form";
import { Input, Textarea } from "../common/Input";
import { Button } from "../common/Button";
import { useToast } from "../../context/ToastContext";
import { organizerService } from "../../services/organizer.service";
import { getApiErrorMessage } from "../../lib/api";
import type { OrganizerRequestForm as OrganizerRequestFormValues } from "../../types";

interface OrganizerRequestFormProps {
  defaultValues?: Partial<OrganizerRequestFormValues>;
  onSubmitted: () => void;
  submitLabel?: string;
}

export function OrganizerRequestForm({
  defaultValues,
  onSubmitted,
  submitLabel = "Submit request",
}: OrganizerRequestFormProps) {
  const { showToast } = useToast();
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<OrganizerRequestFormValues>({ defaultValues });

  const onSubmit = async (data: OrganizerRequestFormValues) => {
    setSubmitting(true);
    try {
      await organizerService.submit(data);
      showToast("Request submitted. We'll email you once it's reviewed.", "success");
      onSubmitted();
    } catch (err) {
      showToast(getApiErrorMessage(err, "Couldn't submit your request."), "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <Input
        label="Name"
        placeholder="Your full name"
        error={errors.name?.message}
        {...register("name", { required: "Name is required", maxLength: { value: 100, message: "Too long" } })}
      />
      <Input
        label="Email"
        type="email"
        placeholder="you@example.com"
        error={errors.email?.message}
        {...register("email", { required: "Email is required" })}
      />
      <Input
        label="Phone"
        placeholder="+1 555 123 4567"
        error={errors.phone?.message}
        {...register("phone", {
          required: "Phone number is required",
          pattern: { value: /^[+\d\s\-()]{6,30}$/, message: "Enter a valid phone number" },
        })}
      />
      <Textarea
        label="Tell us about your event plans"
        placeholder="What kind of events do you want to host? Give us a bit of context (20–2000 characters)."
        rows={5}
        error={errors.message?.message}
        {...register("message", {
          required: "Please tell us a bit about your plans",
          minLength: { value: 20, message: "Please write at least 20 characters" },
          maxLength: { value: 2000, message: "Message is too long" },
        })}
      />
      <Button type="submit" fullWidth isLoading={submitting}>
        {submitLabel}
      </Button>
    </form>
  );
}