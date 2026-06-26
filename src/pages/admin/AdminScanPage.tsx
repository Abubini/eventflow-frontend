import { useEffect, useState } from "react";
import { TicketScanner } from "../../components/scanner/TicketScanner";
import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { eventService } from "../../services/event.service";
import { useAuth } from "../../context/AuthContext";
import type { EventDTO } from "../../types";

type Scope = "mine" | "others";

export default function AdminScanPage() {
  const { user } = useAuth();
  const [scope, setScope] = useState<Scope>("mine");

  const [myEvents, setMyEvents] = useState<EventDTO[]>([]);
  const [otherEvents, setOtherEvents] = useState<EventDTO[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      eventService.getMine(0, 200).catch(() => ({ content: [] as EventDTO[] })),
      eventService.searchAllStatuses().catch(() => [] as EventDTO[]),
    ])
      .then(([mineRes, all]) => {
        setMyEvents(mineRes.content);
        setOtherEvents(all.filter((e) => e.createdBy?.id !== user?.id));
      })
      .finally(() => setLoading(false));
  }, [user?.id]);

  const activeEvents = scope === "mine" ? myEvents : otherEvents;

  return (
    <DashboardLayout>
      <div className="mb-6">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-text">QR scanner</h1>
        <p className="text-text-secondary mt-1">Scan tickets at the door to check attendees in.</p>
      </div>

      <div className="flex items-center gap-1 mb-8 bg-card border border-border rounded-lg p-1 w-fit">
        <button
          type="button"
          onClick={() => setScope("mine")}
          className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
            scope === "mine" ? "bg-gold/15 text-gold" : "text-text-secondary hover:text-text"
          }`}
        >
          Scan my events
        </button>
        <button
          type="button"
          onClick={() => setScope("others")}
          className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
            scope === "others" ? "bg-gold/15 text-gold" : "text-text-secondary hover:text-text"
          }`}
        >
          Scan other organizers' events
        </button>
      </div>

      <TicketScanner events={activeEvents} eventsLoading={loading} />
    </DashboardLayout>
  );
}