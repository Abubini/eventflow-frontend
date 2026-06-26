import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { TicketsView } from "../../components/ticket/TicketsView";

export default function MyTicketsPage() {
  return (
    <DashboardLayout>
      <div className="mb-8">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-text">My tickets</h1>
        <p className="text-text-secondary mt-1">Everything you're registered for.</p>
      </div>
      <TicketsView browseEventsPath="/dashboard/events" />
    </DashboardLayout>
  );
}