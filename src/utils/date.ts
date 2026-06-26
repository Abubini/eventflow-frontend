import { format, formatDistanceToNow, isPast } from "date-fns";

/** Backend sends LocalDateTime without a timezone suffix; treat as local. */
export function parseBackendDate(value: string | null | undefined): Date | null {
  if (!value) return null;
  return new Date(value);
}

export function formatEventDate(value: string | null | undefined): string {
  const date = parseBackendDate(value);
  if (!date) return "—";
  return format(date, "EEE, MMM d yyyy");
}

export function formatEventTime(value: string | null | undefined): string {
  const date = parseBackendDate(value);
  if (!date) return "—";
  return format(date, "h:mm a");
}

export function formatEventDateTime(value: string | null | undefined): string {
  const date = parseBackendDate(value);
  if (!date) return "—";
  return format(date, "EEE, MMM d yyyy 'at' h:mm a");
}

export function formatShortDate(value: string | null | undefined): string {
  const date = parseBackendDate(value);
  if (!date) return "—";
  return format(date, "MMM d, yyyy");
}

export function formatRelative(value: string | null | undefined): string {
  const date = parseBackendDate(value);
  if (!date) return "—";
  return formatDistanceToNow(date, { addSuffix: true });
}

export function isEventPast(value: string | null | undefined): boolean {
  const date = parseBackendDate(value);
  if (!date) return false;
  return isPast(date);
}

/** Converts a <input type="datetime-local"> value to ISO string the backend expects. */
export function localInputToIso(value: string): string {
  // value looks like "2026-08-01T18:30" — already matches LocalDateTime format closely enough
  return value;
}

/** Converts a backend ISO LocalDateTime string into a value usable in <input type="datetime-local">. */
export function isoToLocalInput(value: string | null | undefined): string {
  if (!value) return "";
  return value.slice(0, 16);
}
