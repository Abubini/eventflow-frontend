import { PublicLayout } from "../../components/layout/PublicLayout";
import { EventBrowser } from "../../components/event/EventBrowser";

export default function EventsListingPage() {
  return (
    <PublicLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
        <div className="mb-8">
          <span className="text-xs uppercase tracking-wider text-gold font-semibold">Browse</span>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-text mt-1">All events</h1>
          <p className="text-text-secondary mt-2">Find something worth your evening.</p>
        </div>
        <EventBrowser />
      </div>
    </PublicLayout>
  );
}