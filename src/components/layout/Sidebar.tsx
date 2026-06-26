import { NavLink } from "react-router-dom";
import type { ReactNode } from "react";
import {
  LayoutDashboard,
  Ticket,
  Clock,
  UserCircle,
  CalendarPlus,
  CalendarDays,
  Users,
  QrCode,
  ShieldCheck,
  ClipboardList,
  Mail,
  Compass,
} from "lucide-react";
import type { UserRole } from "../../types";

interface NavItem {
  to: string;
  label: string;
  icon: ReactNode;
  end?: boolean;
}

const userNav: NavItem[] = [
  { to: "/dashboard", label: "Dashboard", icon: <LayoutDashboard size={18} />, end: true },
  { to: "/dashboard/events", label: "Browse Events", icon: <Compass size={18} /> },
  { to: "/my-tickets", label: "My Tickets", icon: <Ticket size={18} /> },
  { to: "/my-waitlist", label: "My Waitlist", icon: <Clock size={18} /> },
  { to: "/profile", label: "Profile", icon: <UserCircle size={18} /> },
  { to: "/organizer/request-status", label: "Organizer Request", icon: <Mail size={18} /> },
];

const organizerNav: NavItem[] = [
  { to: "/organizer/dashboard", label: "Dashboard", icon: <LayoutDashboard size={18} />, end: true },
  { to: "/organizer/events", label: "My Events", icon: <CalendarDays size={18} /> },
  { to: "/organizer/events/new", label: "Create Event", icon: <CalendarPlus size={18} /> },
  { to: "/organizer/scan", label: "QR Scanner", icon: <QrCode size={18} /> },
    { to: "/organizer/events/browse", label: "Browse Events", icon: <Compass size={18} /> }, // new
  { to: "/organizer/tickets", label: "My Tickets", icon: <Ticket size={18} /> },            // new
  { to: "/organizer/waitlist", label: "My Waitlist", icon: <Clock size={18} /> }, 
];

const adminNav: NavItem[] = [
  { to: "/admin/dashboard", label: "Dashboard", icon: <LayoutDashboard size={18} />, end: true },
  { to: "/admin/users", label: "Users", icon: <Users size={18} /> },
  { to: "/admin/events", label: "Events", icon: <ClipboardList size={18} /> },
  { to: "/admin/organizer-requests", label: "Organizer Requests", icon: <ShieldCheck size={18} /> },
  { to: "/admin/scan", label: "QR Scanner", icon: <QrCode size={18} /> },
];

function navForRole(role: UserRole | undefined): NavItem[] {
  if (role === "STAFF") return adminNav;
  if (role === "ORGANIZER") return organizerNav;
  return userNav;
}

export function Sidebar({ role }: { role: UserRole | undefined }) {
  const items = navForRole(role);

  return (
    <nav className="flex flex-col gap-1 p-3">
      {items.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end}
          className={({ isActive }) =>
            `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
              isActive
                ? "bg-gold/10 text-gold"
                : "text-text-secondary hover:text-text hover:bg-white/5"
            }`
          }
        >
          {item.icon}
          {item.label}
        </NavLink>
      ))}
    </nav>
  );
}
