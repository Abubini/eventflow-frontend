import { CalendarDays, MapPin, User, Users } from "lucide-react";
import type { TicketDTO } from "../../types";
import { formatEventDateTime } from "../../utils/date";
import { Badge } from "../common/Badge";
import { regStatusBadge } from "../../utils/badges";

interface TicketCardProps {
  ticket: TicketDTO;
}

export function TicketCard({ ticket }: TicketCardProps) {
  const badge = regStatusBadge(ticket.status);
  const attendeeCount = ticket.attendeeCount ?? 1;

  return (
    <div className="rounded-2xl overflow-hidden border border-border bg-card max-w-md w-full shadow-xl shadow-black/30">
      <div className="bg-gold px-5 py-3 flex items-center justify-between">
        <span className="font-display font-bold text-[#1a1410] text-sm tracking-wide uppercase">
          Admission Ticket
        </span>
        <Badge label={badge.label} className="bg-[#1a1410]/15 text-[#1a1410] border-[#1a1410]/20" />
      </div>

      <div className="p-6">
        <h3 className="font-display font-bold text-xl text-text mb-4 leading-snug">{ticket.eventTitle}</h3>

        <div className="space-y-2.5 text-sm text-text-secondary mb-5">
          <p className="flex items-center gap-2">
            <CalendarDays size={15} className="text-gold/70 shrink-0" />
            {formatEventDateTime(ticket.eventDateTime)}
          </p>
          <p className="flex items-center gap-2">
            <MapPin size={15} className="text-gold/70 shrink-0" />
            {ticket.eventLocation}
          </p>
          <p className="flex items-center gap-2">
            <User size={15} className="text-gold/70 shrink-0" />
            {ticket.attendeeName}
          </p>
          <p className="flex items-center gap-2">
            <Users size={15} className="text-gold/70 shrink-0" />
            {attendeeCount} {attendeeCount === 1 ? "person" : "people"}
          </p>
        </div>
      </div>

      <div className="relative px-5">
        <div className="ticket-perf" />
        <span className="absolute -left-[14px] -top-[9px] w-[18px] h-[18px] rounded-full bg-bg" />
        <span className="absolute -right-[14px] -top-[9px] w-[18px] h-[18px] rounded-full bg-bg" />
      </div>

      <div className="p-6 flex flex-col items-center">
        {ticket.qrCodeBase64 ? (
          <img
            src={`data:image/png;base64,${ticket.qrCodeBase64}`}
            alt={`QR code for ticket ${ticket.ticketCode}`}
            className="w-44 h-44 rounded-lg bg-white p-2"
          />
        ) : (
          <div className="w-44 h-44 rounded-lg bg-white/5 flex items-center justify-center text-text-secondary text-xs">
            QR unavailable
          </div>
        )}
        <p className="mt-3 font-mono text-xs text-text-secondary/70 break-all text-center">
          {ticket.ticketCode}
        </p>
        {ticket.scanned && (
          <p className="mt-2 text-xs text-gold font-medium">Checked in already</p>
        )}
      </div>
    </div>
  );
}