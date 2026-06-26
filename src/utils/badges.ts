import type { EventStatus, RegStatus, RequestStatus } from "../types";

interface BadgeStyle {
  label: string;
  className: string;
}

export function eventStatusBadge(status: EventStatus): BadgeStyle {
  switch (status) {
    case "PUBLISHED":
      return { label: "Published", className: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30" };
    case "DRAFT":
      return { label: "Draft", className: "bg-zinc-500/15 text-zinc-300 border-zinc-500/30" };
    case "CANCELLED":
      return { label: "Cancelled", className: "bg-red-500/15 text-red-400 border-red-500/30" };
  }
}

export function regStatusBadge(status: RegStatus): BadgeStyle {
  switch (status) {
    case "CONFIRMED":
      return { label: "Confirmed", className: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30" };
    case "WAITLISTED":
      return { label: "Waitlisted", className: "bg-gold/15 text-gold border-gold/30" };
    case "CANCELLED":
      return { label: "Cancelled", className: "bg-red-500/15 text-red-400 border-red-500/30" };
  }
}

export function requestStatusBadge(status: RequestStatus): BadgeStyle {
  switch (status) {
    case "APPROVED":
      return { label: "Approved", className: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30" };
    case "PENDING":
      return { label: "Pending", className: "bg-gold/15 text-gold border-gold/30" };
    case "DECLINED":
      return { label: "Declined", className: "bg-red-500/15 text-red-400 border-red-500/30" };
  }
}

export function roleLabel(role: string): string {
  switch (role) {
    case "ATTENDEE":
      return "Attendee";
    case "ORGANIZER":
      return "Organizer";
    case "STAFF":
      return "Staff";
    default:
      return role;
  }
}
