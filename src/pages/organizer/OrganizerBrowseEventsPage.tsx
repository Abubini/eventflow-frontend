import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { EventBrowser } from "../../components/event/EventBrowser";

export default function OrganizerBrowseEventsPage() {
  return (
    <DashboardLayout>
      <div className="mb-8">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-text">Browse events</h1>
        <p className="text-text-secondary mt-1">
          Discover events from other organizers — register or join a waitlist just like any attendee.
        </p>
      </div>
      <EventBrowser />
    </DashboardLayout>
  );
}