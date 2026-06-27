import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { CalendarDays, MapPin, Users, Clock, ArrowLeft, Ticket as TicketIcon } from "lucide-react";
import { PublicLayout } from "../../components/layout/PublicLayout";
import { Button } from "../../components/common/Button";
import { Loader } from "../../components/common/Loader";
import { Badge } from "../../components/common/Badge";
import { Card } from "../../components/common/Card";
import { eventService } from "../../services/event.service";
import { registrationService } from "../../services/registration.service";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { getApiErrorMessage } from "../../lib/api";
import { eventStatusBadge } from "../../utils/badges";
import { formatEventDate, formatEventTime } from "../../utils/date";
import type { EventDTO, ScheduleDTO } from "../../types";

export default function EventDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const { isAuthenticated, user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [event, setEvent] = useState<EventDTO | null>(null);
  const [schedules, setSchedules] = useState<ScheduleDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [registered, setRegistered] = useState(false);
  // Raw text from the optional "number of people" input. Kept as a string
  // (not a number) so the field can be genuinely empty rather than forced
  // to a number — parsed down to an actual attendee count only when needed.
  const [attendeeCountInput, setAttendeeCountInput] = useState("");
  // Backend validation message (e.g. "only 2 seat(s) left") shown inline
  // next to the input, in addition to the toast, since it's specific
  // feedback the person needs to see right where they made the mistake.
  const [registerError, setRegisterError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    Promise.all([eventService.getById(id), eventService.getSchedules(id).catch(() => [])])
      .then(([ev, sch]) => {
        setEvent(ev);
        setSchedules(sch);
      })
      .catch(() => setEvent(null))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    if (!id || !isAuthenticated) return;
    registrationService
      .getTicket(id)
      .then(() => setRegistered(true))
      .catch(() => setRegistered(false));
  }, [id, isAuthenticated]);

  if (loading) return <PublicLayout><Loader fullScreen label="Loading event…" /></PublicLayout>;

  if (!event) {
    return (
      <PublicLayout>
        <div className="max-w-3xl mx-auto px-4 py-20 text-center">
          <h1 className="font-display text-2xl font-bold text-text mb-2">Event not found</h1>
          <p className="text-text-secondary mb-6">
            This event may have been removed or the link is incorrect.
          </p>
          <Link to="/events">
            <Button variant="secondary" leftIcon={<ArrowLeft size={16} />}>
              Back to events
            </Button>
          </Link>
        </div>
      </PublicLayout>
    );
  }

  const full = event.capacity != null && event.registeredCount >= event.capacity;
  const badge = eventStatusBadge(event.status);
  const isOwnEvent = isAuthenticated && event.createdBy?.id === user?.id;
  // Shown as a hint only ("X seats left") — not enforced client-side. The
  // backend is the source of truth for capacity and returns a 400 with a
  // clear message when the requested count exceeds what's available, so we
  // let any value through and surface that response instead of guessing.
  const remainingSeats = event.capacity != null ? event.capacity - event.registeredCount : null;

  // The field is optional: blank or invalid input falls back to 1, same as
  // the backend's own default when attendeeCount is omitted entirely. We
  // only floor it at 1 here — no upper clamp — so a too-large number is
  // actually sent and rejected by the backend's real capacity check.
  const parsedAttendeeCount = Number.parseInt(attendeeCountInput, 10);
  const attendeeCount =
    attendeeCountInput.trim() === "" || Number.isNaN(parsedAttendeeCount)
      ? 1
      : Math.max(1, parsedAttendeeCount);

  const handleRegister = async () => {
    if (!isAuthenticated) {
      navigate("/login", { state: { from: { pathname: `/events/${event.id}` } } });
      return;
    }
    setActionLoading(true);
    setRegisterError(null);
    try {
      await registrationService.register(event.id, { attendeeCount });
      showToast(
        attendeeCount === 1
          ? "You're registered. Find your ticket under My Tickets."
          : `You're registered for ${attendeeCount} people. Find your ticket under My Tickets.`,
        "success"
      );
      setRegistered(true);
      setEvent((prev) => (prev ? { ...prev, registeredCount: prev.registeredCount + attendeeCount } : prev));
    } catch (err) {
      const message = getApiErrorMessage(err, "Couldn't complete your registration.");
      setRegisterError(message);
      showToast(message, "error");
    } finally {
      setActionLoading(false);
    }
  };

  const handleWaitlist = async () => {
    if (!isAuthenticated) {
      navigate("/login", { state: { from: { pathname: `/events/${event.id}` } } });
      return;
    }
    setActionLoading(true);
    try {
      await registrationService.joinWaitlist(event.id);
      showToast("You're on the waitlist — we'll email you if a spot opens up.", "success");
    } catch (err) {
      showToast(getApiErrorMessage(err, "Couldn't join the waitlist."), "error");
    } finally {
      setActionLoading(false);
    }
  };

  const canRegister = isAuthenticated && (user?.role === "ATTENDEE" || user?.role === "ORGANIZER");

  return (
    <PublicLayout>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
        <Link
          to="/events"
          className="inline-flex items-center gap-1.5 text-sm text-text-secondary hover:text-gold transition-colors mb-6"
        >
          <ArrowLeft size={15} /> Back to events
        </Link>

        <div className="flex items-start justify-between gap-4 mb-6 flex-wrap">
          <div>
            <Badge label={badge.label} className={badge.className} />
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-text mt-3 leading-tight">
              {event.title}
            </h1>
            <p className="text-text-secondary mt-2">
              Hosted by <span className="text-text">{event.createdBy?.name ?? "EventFlow"}</span>
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <Card className="p-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <InfoRow icon={<CalendarDays size={18} />} label="Date">
                  {formatEventDate(event.dateTime)}
                </InfoRow>
                <InfoRow icon={<Clock size={18} />} label="Time">
                  {formatEventTime(event.dateTime)}
                </InfoRow>
                <InfoRow icon={<MapPin size={18} />} label="Location">
                  {event.location}
                </InfoRow>
                <InfoRow icon={<Users size={18} />} label="Capacity">
                  {event.capacity != null
                    ? `${event.registeredCount} / ${event.capacity} seats taken`
                    : `${event.registeredCount} registered · open capacity`}
                </InfoRow>
              </div>
            </Card>

            {event.description && (
              <div>
                <h2 className="font-display text-lg font-semibold text-text mb-3">About this event</h2>
                <p className="text-text-secondary leading-relaxed whitespace-pre-line">
                  {event.description}
                </p>
              </div>
            )}

            {schedules.length > 0 && (
              <div>
                <h2 className="font-display text-lg font-semibold text-text mb-3">Schedule</h2>
                <div className="space-y-3">
                  {schedules.map((s) => (
                    <Card key={s.id} className="p-4 flex gap-4">
                      <div className="text-xs text-gold font-medium shrink-0 w-20 pt-0.5">
                        {formatEventTime(s.startTime)}
                      </div>
                      <div>
                        <p className="font-medium text-text text-sm">{s.sessionTitle}</p>
                        {s.description && (
                          <p className="text-sm text-text-secondary mt-1">{s.description}</p>
                        )}
                      </div>
                    </Card>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Registration sidebar */}
          <div>
            <Card className="p-6 sticky top-24">
              {event.status !== "PUBLISHED" ? (
                <p className="text-sm text-text-secondary">
                  This event isn't open for registration yet.
                </p>
              ) : isOwnEvent ? (
                <div className="text-center">
                  <CalendarDays size={28} className="text-gold mx-auto mb-2" />
                  <p className="text-sm text-text font-medium mb-1">This is your event</p>
                  <p className="text-xs text-text-secondary mb-4">
                    You can't register or join the waitlist for an event you organize.
                  </p>
                  <Link to={`/organizer/events/${event.id}/edit`}>
                    <Button variant="secondary" fullWidth>
                      Manage this event
                    </Button>
                  </Link>
                </div>
              ) : registered ? (
                <div className="text-center">
                  <TicketIcon size={28} className="text-gold mx-auto mb-2" />
                  <p className="text-sm text-text font-medium mb-1">You're going!</p>
                  <p className="text-xs text-text-secondary mb-4">
                    Find your QR ticket in My Tickets.
                  </p>
                  <Link to="/my-tickets">
                    <Button variant="secondary" fullWidth>
                      View my ticket
                    </Button>
                  </Link>
                </div>
              ) : full ? (
                <>
                  <p className="text-sm font-semibold text-gold uppercase tracking-wide mb-1">
                    Sold out
                  </p>
                  <p className="text-sm text-text-secondary mb-4">
                    Join the waitlist and we'll notify you if a seat frees up.
                  </p>
                  <Button fullWidth isLoading={actionLoading} onClick={handleWaitlist}>
                    Join waitlist
                  </Button>
                </>
              ) : (
                <>
                  <p className="text-sm text-text-secondary mb-4">
                    Reserve your seat — it only takes a moment.
                  </p>
                  {canRegister && (
                    <div className="mb-4">
                      <label htmlFor="attendee-count" className="text-sm font-medium text-text-secondary">
                        Number of people <span className="text-text-secondary/60">(optional, defaults to 1)</span>
                      </label>
                      <input
                        id="attendee-count"
                        type="number"
                        min={1}
                        placeholder="1"
                        value={attendeeCountInput}
                        onChange={(e) => {
                          setAttendeeCountInput(e.target.value);
                          setRegisterError(null);
                        }}
                        aria-invalid={!!registerError}
                        className={`mt-1.5 w-full h-11 rounded-lg bg-bg border px-3.5 text-sm text-text placeholder:text-text-secondary/40 focus:outline-none focus:ring-2 focus:border-gold/50 ${
                          registerError
                            ? "border-red-500/60 focus:ring-red-500/40"
                            : "border-border focus:ring-gold/50"
                        }`}
                      />
                      {registerError ? (
                        <p className="text-xs text-red-400 mt-2">{registerError}</p>
                      ) : (
                        remainingSeats != null && (
                          <p className="text-xs text-text-secondary/70 mt-2">
                            {remainingSeats} seat{remainingSeats === 1 ? "" : "s"} left
                          </p>
                        )
                      )}
                    </div>
                  )}
                  <Button
                    fullWidth
                    isLoading={actionLoading}
                    onClick={handleRegister}
                    disabled={isAuthenticated && !canRegister}
                  >
                    Register for this event
                  </Button>
                  {isAuthenticated && !canRegister && (
                    <p className="text-xs text-text-secondary/70 mt-3 text-center">
                      Staff accounts can't register directly — use Admin Register instead.
                    </p>
                  )}
                </>
              )}
            </Card>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}

function InfoRow({ icon, label, children }: { icon: React.ReactNode; label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3">
      <span className="text-gold/70 mt-0.5">{icon}</span>
      <div>
        <p className="text-xs text-text-secondary/70 uppercase tracking-wide">{label}</p>
        <p className="text-sm text-text font-medium mt-0.5">{children}</p>
      </div>
    </div>
  );
}