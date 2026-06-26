import { api } from "../lib/api";
import type {
  BookingRequest,
  Page,
  RegistrationDTO,
  ScanRequest,
  ScanResultDTO,
  TicketDTO,
  UserDTO,
  WaitlistDTO,
} from "../types";

export const registrationService = {
  register(eventId: number | string, payload?: BookingRequest) {
    return api
      .post<RegistrationDTO>(`/api/events/${eventId}/register`, payload ?? { attendeeCount: 1 })
      .then((r) => r.data);
  },

  cancel(eventId: number | string) {
    return api.delete<void>(`/api/events/${eventId}/register`).then((r) => r.data);
  },

  getMyRegistrations(page = 0, size = 20) {
    return api
      .get<Page<RegistrationDTO>>("/api/users/me/registrations", { params: { page, size } })
      .then((r) => r.data);
  },

  getTicket(eventId: number | string) {
    return api.get<TicketDTO>(`/api/events/${eventId}/ticket`).then((r) => r.data);
  },

  scanTicket(eventId: number | string, payload: ScanRequest) {
    return api
      .post<ScanResultDTO>(`/api/events/${eventId}/scan`, payload)
      .then((r) => r.data);
  },

  getAttendees(eventId: number | string, page = 0, size = 20) {
    return api
      .get<Page<UserDTO>>(`/api/events/${eventId}/attendees`, { params: { page, size } })
      .then((r) => r.data);
  },

  joinWaitlist(eventId: number | string) {
    return api.post<WaitlistDTO>(`/api/events/${eventId}/waitlist`).then((r) => r.data);
  },

  leaveWaitlist(eventId: number | string) {
    return api.delete<void>(`/api/events/${eventId}/waitlist`).then((r) => r.data);
  },

  getMyWaitlist() {
    return api.get<WaitlistDTO[]>("/api/users/me/waitlist").then((r) => r.data);
  },

  // Staff only
  adminRegister(eventId: number | string, userId: number | string, payload?: BookingRequest) {
    return api
      .post<RegistrationDTO>(
        `/api/admin/events/${eventId}/register/${userId}`,
        payload ?? { attendeeCount: 1 }
      )
      .then((r) => r.data);
  },
};
