// ──────────────────────────────────────────────────────────
// Enums — must match backend exactly (com.ctbe.eventflow.model)
// ──────────────────────────────────────────────────────────

export type UserRole = "ATTENDEE" | "ORGANIZER" | "STAFF";

export type EventStatus = "DRAFT" | "PUBLISHED" | "CANCELLED";

export type RegStatus = "CONFIRMED" | "CANCELLED" | "WAITLISTED";

export type RequestStatus = "PENDING" | "APPROVED" | "DECLINED";

// ──────────────────────────────────────────────────────────
// Response DTOs
// ──────────────────────────────────────────────────────────

export interface UserDTO {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  active: boolean;
  createdAt: string;
}

export interface EventDTO {
  id: number;
  title: string;
  description: string | null;
  location: string;
  dateTime: string; // ISO LocalDateTime, no timezone
  capacity: number | null;
  registeredCount: number;
  status: EventStatus;
  createdBy: UserDTO;
  createdAt: string;
}

export interface ScheduleDTO {
  id: number;
  eventId: number;
  sessionTitle: string;
  description: string | null;
  startTime: string;
  endTime: string;
  createdAt: string;
}

export interface RegistrationDTO {
  id: number;
  eventId: number;
  eventTitle: string;
  userId: number;
  userName: string;
  registeredAt: string;
  status: RegStatus;
  ticketCode: string;
  scanned: boolean;
  scannedAt: string | null;
  attendeeCount: number;
}

export interface TicketDTO {
  registrationId: number;
  ticketCode: string;
  eventId: number;
  eventTitle: string;
  eventLocation: string;
  eventDateTime: string;
  attendeeId: number;
  attendeeName: string;
  attendeeEmail: string;
  registeredAt: string;
  status: RegStatus;
  scanned: boolean;
  scannedAt: string | null;
  attendeeCount: number;
  qrCodeBase64: string;
}

export interface ScanResultDTO {
  valid: boolean;
  message: string;
  ticketCode?: string;
  attendeeName?: string;
  attendeeEmail?: string;
  eventTitle?: string;
  eventDateTime?: string;
  scannedAt?: string;
}

export interface WaitlistDTO {
  id: number;
  eventId: number;
  eventTitle: string;
  userId: number;
  userName: string;
  createdAt: string;
  notified: boolean;
}

export interface OrganizerRequestDTO {
  id: number;
  userId: number;
  userEmail: string;
  userCurrentRole: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  status: RequestStatus;
  reviewedByName: string | null;
  reviewNote: string | null;
  createdAt: string;
  reviewedAt: string | null;
}

export interface TokenResponse {
  token: string;
  type: string;
  expiresIn: number;
  user: UserDTO;
}

export interface ErrorResponse {
  status: number;
  error: string;
  message: string;
  path?: string;
  timestamp?: string;
  fieldErrors?: Record<string, string>;
}

// Spring Data Page<T> wrapper
export interface Page<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number; // current page (0-indexed)
  size: number;
  first: boolean;
  last: boolean;
  numberOfElements: number;
  empty: boolean;
}

// ──────────────────────────────────────────────────────────
// Request DTOs
// ──────────────────────────────────────────────────────────

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
}

export interface CreateEventRequest {
  title: string;
  description?: string;
  location: string;
  dateTime: string;
  capacity?: number;
  status?: EventStatus;
}

export interface UpdateEventRequest {
  title?: string;
  description?: string;
  location?: string;
  dateTime?: string;
  capacity?: number;
  status?: EventStatus;
}

export interface CreateEventForOrganizerRequest extends CreateEventRequest {
  organizerId: number;
}

export interface CreateScheduleRequest {
  sessionTitle: string;
  description?: string;
  startTime: string;
  endTime: string;
}

export interface BookingRequest {
  attendeeCount: number;
}

export interface ScanRequest {
  ticketCode: string;
}

export interface OrganizerRequestForm {
  name: string;
  email: string;
  phone: string;
  message: string;
}

export interface ReviewRequest {
  decision: "APPROVED" | "DECLINED";
  note?: string;
}

export interface RoleUpdateRequest {
  role: UserRole;
}

export interface UpdateProfileRequest {
  name: string;
}

export interface EventSearchParams {
  keyword?: string;
  location?: string;
  status?: EventStatus;
  from?: string;
  to?: string;
}
