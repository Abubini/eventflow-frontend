import { useEffect, useState } from "react";
import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { TicketScanner } from "../../components/scanner/TicketScanner";
import { eventService } from "../../services/event.service";
import type { EventDTO } from "../../types";

export default function QrScannerPage() {
  const [events, setEvents] = useState<EventDTO[]>([]);
  const [eventsLoading, setEventsLoading] = useState(true);

  useEffect(() => {
    eventService
      .getMine(0, 200)
      .then((res) => setEvents(res.content))
      .catch(() => setEvents([]))
      .finally(() => setEventsLoading(false));
  }, []);

  return (
    <DashboardLayout>
      <div className="mb-8">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-text">QR scanner</h1>
        <p className="text-text-secondary mt-1">Scan tickets at the door to check attendees in.</p>
      </div>
      <TicketScanner events={events} eventsLoading={eventsLoading} />
    </DashboardLayout>
  );
}