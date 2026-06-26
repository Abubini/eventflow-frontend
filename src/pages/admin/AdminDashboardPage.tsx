import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Users, CalendarDays, Ticket, Mail, ArrowRight } from "lucide-react";
import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { StatCard } from "../../components/common/StatCard";
import { Loader } from "../../components/common/Loader";
import { userService } from "../../services/user.service";
import { eventService } from "../../services/event.service";
import { organizerService } from "../../services/organizer.service";

export default function AdminDashboardPage() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    users: 0,
    events: 0,
    registrations: 0,
    pendingRequests: 0,
  });

  useEffect(() => {
    Promise.all([
      userService.listAll(0, 1).catch(() => ({ totalElements: 0 })),
      eventService.search({}).catch(() => []),
      organizerService.listAll("PENDING", 0, 1).catch(() => ({ totalElements: 0 })),
    ]).then(([usersRes, allEvents, pendingRes]) => {
      const registrationsTotal = allEvents.reduce((sum, e) => sum + e.registeredCount, 0);
      setStats({
        users: usersRes.totalElements,
        events: allEvents.length,
        registrations: registrationsTotal,
        pendingRequests: pendingRes.totalElements,
      });
      setLoading(false);
    });
  }, []);

  return (
    <DashboardLayout>
      <div className="mb-8">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-text">Admin overview</h1>
        <p className="text-text-secondary mt-1">Platform-wide statistics at a glance.</p>
      </div>

      {loading ? (
        <Loader label="Loading platform stats…" />
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
            <StatCard label="Total users" value={stats.users} icon={<Users size={20} />} accent />
            <StatCard label="Total events" value={stats.events} icon={<CalendarDays size={20} />} />
            <StatCard label="Registrations" value={stats.registrations} icon={<Ticket size={20} />} />
            <StatCard label="Pending requests" value={stats.pendingRequests} icon={<Mail size={20} />} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <QuickLink to="/admin/users" label="Manage users" />
            <QuickLink to="/admin/events" label="Manage events" />
            <QuickLink to="/admin/organizer-requests" label="Review organizer requests" />
          </div>
        </>
      )}
    </DashboardLayout>
  );
}

function QuickLink({ to, label }: { to: string; label: string }) {
  return (
    <Link
      to={to}
      className="flex items-center justify-between rounded-2xl border border-border bg-card p-5 hover:border-gold/40 transition-colors group"
    >
      <span className="text-sm font-medium text-text group-hover:text-gold transition-colors">{label}</span>
      <ArrowRight size={16} className="text-text-secondary group-hover:text-gold transition-colors" />
    </Link>
  );
}
