import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Ticket, Clock, CalendarCheck, ArrowRight } from "lucide-react";
import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { StatCard } from "../../components/common/StatCard";
import { Card } from "../../components/common/Card";
import { Loader } from "../../components/common/Loader";
import { EmptyState } from "../../components/common/EmptyState";
import { Badge } from "../../components/common/Badge";
import { useAuth } from "../../context/AuthContext";
import { registrationService } from "../../services/registration.service";
import { regStatusBadge } from "../../utils/badges";
import { formatEventDateTime } from "../../utils/date";
import type { RegistrationDTO, WaitlistDTO } from "../../types";

export default function UserDashboardPage() {
  const { user } = useAuth();
  const [registrations, setRegistrations] = useState<RegistrationDTO[]>([]);
  const [waitlist, setWaitlist] = useState<WaitlistDTO[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      registrationService.getMyRegistrations(0, 50).catch(() => ({ content: [] as RegistrationDTO[] })),
      registrationService.getMyWaitlist().catch(() => [] as WaitlistDTO[]),
    ]).then(([regRes, waitlistRes]) => {
      setRegistrations(regRes.content);
      setWaitlist(waitlistRes);
      setLoading(false);
    });
  }, []);

  const confirmed = registrations.filter((r) => r.status === "CONFIRMED");

  return (
    <DashboardLayout>
      <div className="mb-8">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-text">
          Welcome back, {user?.name?.split(" ")[0]}
        </h1>
        <p className="text-text-secondary mt-1">Here's what's coming up for you.</p>
      </div>

      {loading ? (
        <Loader label="Loading your dashboard…" />
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
            <StatCard
              label="Registered events"
              value={confirmed.length}
              icon={<CalendarCheck size={20} />}
              accent
            />
            <StatCard label="Active tickets" value={confirmed.length} icon={<Ticket size={20} />} />
            <StatCard label="On waitlist" value={waitlist.length} icon={<Clock size={20} />} />
          </div>

          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-lg font-semibold text-text">Recent registrations</h2>
            <Link to="/my-tickets" className="text-sm text-gold hover:underline flex items-center gap-1">
              View all <ArrowRight size={14} />
            </Link>
          </div>

          {confirmed.length === 0 ? (
            <EmptyState
              icon={<Ticket size={36} />}
              title="No tickets yet"
              description="Browse events and register to see your tickets here."
              action={
                <Link to="/events" className="text-sm font-medium text-gold hover:underline">
                  Browse events →
                </Link>
              }
            />
          ) : (
            <div className="space-y-3">
              {confirmed.slice(0, 5).map((r) => {
                const badge = regStatusBadge(r.status);
                return (
                  <Card key={r.id} className="p-4 flex items-center justify-between gap-4 flex-wrap">
                    <div>
                      <p className="font-medium text-text text-sm">{r.eventTitle}</p>
                      <p className="text-xs text-text-secondary mt-0.5">
                        Registered {formatEventDateTime(r.registeredAt)}
                      </p>
                    </div>
                    <Badge label={badge.label} className={badge.className} />
                  </Card>
                );
              })}
            </div>
          )}
        </>
      )}
    </DashboardLayout>
  );
}
