import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { WaitlistView } from "../../components/waitlist/WaitlistView";

export default function OrganizerWaitlistPage() {
  return (
    <DashboardLayout>
      <div className="mb-8">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-text">My waitlist</h1>
        <p className="text-text-secondary mt-1">Events you're waiting for a seat at, as an attendee.</p>
      </div>
      <WaitlistView browseEventsPath="/organizer/events/browse" />
    </DashboardLayout>
  );
}