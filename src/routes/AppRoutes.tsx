import { Routes, Route } from "react-router-dom";
import { PrivateRoute } from "./PrivateRoute";
import { OrganizerRoute } from "./OrganizerRoute";
import { AdminRoute } from "./AdminRoute";

// Public
import LandingPage from "../pages/public/LandingPage";
import EventsListingPage from "../pages/public/EventsListingPage";
import EventDetailsPage from "../pages/public/EventDetailsPage";
import BecomeOrganizerPage from "../pages/public/BecomeOrganizerPage";

// Auth
import LoginPage from "../pages/auth/LoginPage";
import RegisterPage from "../pages/auth/RegisterPage";

// User
import UserDashboardPage from "../pages/user/UserDashboardPage";
import MyTicketsPage from "../pages/user/MyTicketsPage";
import MyWaitlistPage from "../pages/user/MyWaitlistPage";
import ProfilePage from "../pages/user/ProfilePage";
import OrganizerRequestStatusPage from "../pages/user/OrganizerRequestStatusPage";

// Organizer
import OrganizerDashboardPage from "../pages/organizer/OrganizerDashboardPage";
import MyEventsPage from "../pages/organizer/MyEventsPage";
import CreateEventPage from "../pages/organizer/CreateEventPage";
import EditEventPage from "../pages/organizer/EditEventPage";
import EventSchedulePage from "../pages/organizer/EventSchedulePage";
import AttendeesPage from "../pages/organizer/AttendeesPage";
import QrScannerPage from "../pages/organizer/QrScannerPage";

// Admin
import AdminDashboardPage from "../pages/admin/AdminDashboardPage";
import AdminUsersPage from "../pages/admin/AdminUsersPage";
import AdminEventsPage from "../pages/admin/AdminEventsPage";
import AdminOrganizerRequestsPage from "../pages/admin/AdminOrganizerRequestsPage";
import ReviewOrganizerRequestPage from "../pages/admin/ReviewOrganizerRequestPage";

import NotFoundPage from "../pages/NotFoundPage";

import BrowseEventsPage from "../pages/user/BrowseEventsPage";
import OrganizerBrowseEventsPage from "../pages/organizer/OrganizerBrowseEventsPage";
import OrganizerTicketsPage from "../pages/organizer/OrganizerTicketsPage";
import OrganizerWaitlistPage from "../pages/organizer/OrganizerWaitlistPage";

import AdminScanPage from "../pages/admin/AdminScanPage";

export function AppRoutes() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/events" element={<EventsListingPage />} />
      <Route path="/events/:id" element={<EventDetailsPage />} />
      <Route path="/become-organizer" element={<BecomeOrganizerPage />} />

      {/* Auth */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Authenticated — any role */}
      <Route element={<PrivateRoute />}>
        <Route path="/dashboard" element={<UserDashboardPage />} />
        <Route path="/my-tickets" element={<MyTicketsPage />} />
        <Route path="/my-waitlist" element={<MyWaitlistPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/organizer/request-status" element={<OrganizerRequestStatusPage />} />
        <Route path="/dashboard/events" element={<BrowseEventsPage />} />
      </Route>

      {/* Organizer (and Staff) */}
      <Route element={<OrganizerRoute />}>
        <Route path="/organizer/dashboard" element={<OrganizerDashboardPage />} />
        <Route path="/organizer/events" element={<MyEventsPage />} />
        <Route path="/organizer/events/new" element={<CreateEventPage />} />
        <Route path="/organizer/events/:id/edit" element={<EditEventPage />} />
        <Route path="/organizer/events/:id/schedules" element={<EventSchedulePage />} />
        <Route path="/organizer/events/:id/attendees" element={<AttendeesPage />} />
        <Route path="/organizer/scan" element={<QrScannerPage />} />
        <Route path="/organizer/events/browse" element={<OrganizerBrowseEventsPage />} />
        <Route path="/organizer/events/:id/edit" element={<EditEventPage />} />
        <Route path="/organizer/events/:id/schedules" element={<EventSchedulePage />} />
        <Route path="/organizer/events/:id/attendees" element={<AttendeesPage />} />
        <Route path="/organizer/tickets" element={<OrganizerTicketsPage />} />
        <Route path="/organizer/waitlist" element={<OrganizerWaitlistPage />} />
      </Route>

      {/* Staff / Admin only */}
      <Route element={<AdminRoute />}>
        <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
        <Route path="/admin/users" element={<AdminUsersPage />} />
        <Route path="/admin/events" element={<AdminEventsPage />} />
        <Route path="/admin/organizer-requests" element={<AdminOrganizerRequestsPage />} />
        <Route path="/admin/organizer-requests/:id" element={<ReviewOrganizerRequestPage />} />
        <Route path="/admin/scan" element={<AdminScanPage />} />
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
