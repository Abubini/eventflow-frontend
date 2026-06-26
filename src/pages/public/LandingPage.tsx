import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Calendar, QrCode, Users2, Sparkles } from "lucide-react";
import { PublicLayout } from "../../components/layout/PublicLayout";
import { EventCard } from "../../components/event/EventCard";
import { Button } from "../../components/common/Button";
import { Loader } from "../../components/common/Loader";
import { eventService } from "../../services/event.service";
import type { EventDTO } from "../../types";

export default function LandingPage() {
  const [events, setEvents] = useState<EventDTO[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    eventService
      .list(0, 6, "dateTime")
      .then((page) => setEvents(page.content))
      .catch(() => setEvents([]))
      .finally(() => setLoading(false));
  }, []);

  const marqueeItems = events.length > 0 ? events : null;

  return (
    <PublicLayout>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-border">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(245,158,11,0.08),transparent_50%)]" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-20 sm:py-28 relative">
          <div className="max-w-2xl animate-rise">
            <span className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-gold bg-gold/10 border border-gold/20 rounded-full px-3 py-1.5 mb-6">
              <Sparkles size={13} /> Now boarding new events daily
            </span>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.05] text-text mb-6">
              Every event,
              <br />
              <span className="text-gold">one ticket</span> away.
            </h1>
            <p className="text-base sm:text-lg text-text-secondary max-w-lg mb-8 leading-relaxed">
              Discover events worth showing up for, book a seat in seconds, and walk in with a
              QR code instead of a guest list.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link to="/events">
                <Button size="lg" rightIcon={<ArrowRight size={18} />}>
                  Browse events
                </Button>
              </Link>
              <Link to="/become-organizer">
                <Button size="lg" variant="secondary">
                  Become an organizer
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* Marquee ticker of upcoming event titles — signature motif */}
        {marqueeItems && (
          <div className="border-t border-border bg-navbar/60 overflow-hidden py-3">
            <div className="flex marquee-track whitespace-nowrap w-max">
              {[...marqueeItems, ...marqueeItems].map((e, i) => (
                <span key={`${e.id}-${i}`} className="flex items-center text-sm text-text-secondary px-6">
                  <span className="text-gold mr-2">●</span>
                  {e.title}
                  <span className="mx-6 text-border">/</span>
                </span>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Upcoming events */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-20">
        <div className="flex items-end justify-between mb-8">
          <div>
            <span className="text-xs uppercase tracking-wider text-gold font-semibold">What's on</span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-text mt-1">Upcoming events</h2>
          </div>
          <Link to="/events" className="hidden sm:flex items-center gap-1 text-sm text-gold hover:underline">
            View all <ArrowRight size={14} />
          </Link>
        </div>

        {loading ? (
          <Loader label="Loading events…" />
        ) : events.length === 0 ? (
          <p className="text-text-secondary text-sm">
            No published events yet — check back soon, or{" "}
            <Link to="/become-organizer" className="text-gold hover:underline">
              host your own
            </Link>
            .
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {events.map((event, i) => (
              <div key={event.id} className="animate-rise" style={{ animationDelay: `${i * 60}ms` }}>
                <EventCard event={event} />
              </div>
            ))}
          </div>
        )}

        <div className="sm:hidden mt-6 text-center">
          <Link to="/events">
            <Button variant="secondary" rightIcon={<ArrowRight size={16} />}>
              View all events
            </Button>
          </Link>
        </div>
      </section>

      {/* How it works */}
      <section className="bg-navbar border-y border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-20">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-text mb-10 text-center">
            How EventFlow works
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="text-center px-4">
              <div className="w-12 h-12 rounded-xl bg-gold/15 text-gold flex items-center justify-center mx-auto mb-4">
                <Calendar size={22} />
              </div>
              <h3 className="font-display font-semibold text-text mb-2">Find your event</h3>
              <p className="text-sm text-text-secondary">
                Search and filter by date, location, or keyword to find what's worth your time.
              </p>
            </div>
            <div className="text-center px-4">
              <div className="w-12 h-12 rounded-xl bg-gold/15 text-gold flex items-center justify-center mx-auto mb-4">
                <QrCode size={22} />
              </div>
              <h3 className="font-display font-semibold text-text mb-2">Get your ticket</h3>
              <p className="text-sm text-text-secondary">
                Reserve a seat instantly and receive a QR ticket — no printing, no paperwork.
              </p>
            </div>
            <div className="text-center px-4">
              <div className="w-12 h-12 rounded-xl bg-gold/15 text-gold flex items-center justify-center mx-auto mb-4">
                <Users2 size={22} />
              </div>
              <h3 className="font-display font-semibold text-text mb-2">Walk right in</h3>
              <p className="text-sm text-text-secondary">
                Organizers scan you at the door. No lines, no lists, no fuss.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Become organizer CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-20">
        <div className="rounded-2xl border border-gold/20 bg-gradient-to-br from-card to-card/50 px-6 sm:px-12 py-12 text-center relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_0%,rgba(245,158,11,0.1),transparent_60%)]" />
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-text mb-3 relative">
            Have an event worth hosting?
          </h2>
          <p className="text-text-secondary max-w-md mx-auto mb-7 relative">
            Apply for organizer access to publish events, manage attendees, and scan tickets at
            the door.
          </p>
          <Link to="/become-organizer" className="relative inline-block">
            <Button size="lg">Become an organizer</Button>
          </Link>
        </div>
      </section>
    </PublicLayout>
  );
}
