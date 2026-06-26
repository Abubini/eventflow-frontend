# EventFlow — Frontend

A React + TypeScript + Tailwind CSS frontend for the EventFlow Spring Boot backend. Built to match
the provided design system (warm dark theme, gold accent) and folder structure, wired up against
the **actual** controllers/DTOs found in the uploaded backend project.

## Stack

- React 19 + TypeScript + Vite
- Tailwind CSS v4 (design tokens in `src/index.css`)
- React Router v7 (`src/routes`)
- React Hook Form for all forms
- Axios for API calls, with a JWT interceptor (`src/lib/api.ts`)
- `jsqr` for in-browser camera QR scanning (no native dependency)
- `lucide-react` icons, `date-fns` for dates

## Getting started

```bash
npm install
cp .env.example .env   # point VITE_API_BASE_URL at your backend if it's not on localhost:8080
npm run dev
```

The app expects the Spring Boot backend to be running (default `http://localhost:8080`). CORS on
the backend is already wide open (`allowedOriginPatterns: *`), so no backend changes are needed to
talk to the Vite dev server.

To build for production:

```bash
npm run build
npm run preview   # sanity-check the production build locally
```

## Project structure

Mirrors the structure from the design brief, adapted to the real API surface:

```
src/
├── components/
│   ├── common/      Button, Card, Input/Textarea/Select, Modal, Loader, EmptyState, Badge, Pagination, StatCard
│   ├── layout/       Navbar, Sidebar, Footer, DashboardLayout, PublicLayout, Logo
│   ├── event/        EventCard, EventForm
│   ├── ticket/       TicketCard (QR ticket display)
│   └── admin/        CreateOfficialEventModal
├── pages/
│   ├── public/       Landing, Events listing, Event details, Become Organizer
│   ├── auth/         Login, Register
│   ├── user/         Dashboard, My Tickets, My Waitlist, Profile, Organizer Request Status
│   ├── organizer/     Dashboard, My Events, Create/Edit Event, Schedule, Attendees, QR Scanner
│   └── admin/        Dashboard, Users, Events, Organizer Requests (+ review)
├── services/         One file per backend controller area (auth/event/registration/user/organizer)
├── context/          AuthContext (JWT session), ToastContext (notifications)
├── routes/           AppRoutes, PrivateRoute, OrganizerRoute, AdminRoute, RoleRoute
├── types/            TypeScript mirrors of every backend DTO/enum
├── utils/            date formatting, status badge styling
└── lib/api.ts        Axios instance, JWT injection, 401 handling, error-message extraction
```

## Matching the real backend

The uploaded backend's actual controllers differ a bit from the original design brief, so the
frontend follows the backend as the source of truth:

- **Roles** are `ATTENDEE`, `ORGANIZER`, `STAFF` (not a generic "Admin" — `STAFF` is the admin role).
- **Event status** is `DRAFT` / `PUBLISHED` / `CANCELLED`.
- **Registration status** includes `WAITLISTED`, and waitlisting is its own pair of endpoints
  (`POST`/`DELETE /api/events/{id}/waitlist`, `GET /api/users/me/waitlist`) rather than a flag on
  registration.
- Login returns the JWT **and** the user profile in one response (`TokenResponse`), so no extra
  profile fetch is needed right after login.
- There's a dedicated `GET /api/events/{id}/ticket` (not `/registrations/{id}`) that returns a
  QR code as base64 PNG (`TicketDTO.qrCodeBase64`).

### Known backend gaps the UI works around

A couple of things assumed by the original design brief don't exist as endpoints in this backend.
The frontend works around them, but it's worth knowing about if you extend the API later:

1. **No "my events" or "events by organizer" endpoint.** The repository has
   `findByCreatedBy(User)`, but no controller method exposes it, and the public list
   (`GET /api/events`) only returns `PUBLISHED` events — so an organizer can't see their own
   drafts through it. The organizer "My Events" and "Organizer Dashboard" pages instead call
   `GET /api/events/search` with no filters (which returns events of *every* status, for *every*
   organizer) and filter client-side by `createdBy.id`. This works correctly but is not
   efficient at scale — adding a real `GET /api/organizer/events` (or `findByCreatedBy`-backed
   endpoint, scoped to the authenticated user) is the natural fix.
2. **No "suspend user" endpoint.** `UserDTO.active` exists and is shown as a status badge in
   Admin → Users, but there's no API to toggle it — only `PATCH /api/admin/users/{id}/role`
   exists. The Users page only exposes role management for that reason.
3. **No dedicated "list organizers" endpoint.** The staff "Create official event" flow needs to
   pick an organizer; it pages through `GET /api/admin/users` and filters by `role === "ORGANIZER"`
   client-side.

None of these block normal usage — they're just notes if you want to make the admin/organizer
tooling more efficient later.

## Auth flow

JWT is stored in `localStorage` and attached via an Axios request interceptor
(`Authorization: Bearer <token>`). A response interceptor clears the token and logs the user out
client-side on any `401`. `AuthContext` fetches `/api/users/me` on load to restore a session.

## QR scanning

`organizer/scan` uses `getUserMedia` to access the camera and decodes frames with `jsqr` (pure JS,
no native binary, works in the sandboxed build environment and in the browser). If camera access
fails or isn't available, there's a manual ticket-code entry form that calls the same
`POST /api/events/{eventId}/scan` endpoint.

## Design notes

- Color tokens, typography, and the perforated "ticket stub" motif are defined once in
  `src/index.css` (`@theme` block + `.ticket-edge` / `.ticket-perf` utilities) and reused across
  `EventCard`, `TicketCard`, and the landing page hero divider.
- All interactive elements have visible focus states and respect `prefers-reduced-motion`.
