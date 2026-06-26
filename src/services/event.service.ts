import { api } from "../lib/api";
import type {
  CreateEventForOrganizerRequest,
  CreateEventRequest,
  CreateScheduleRequest,
  EventDTO,
  EventSearchParams,
  EventStatus,
  Page,
  ScheduleDTO,
  UpdateEventRequest,
} from "../types";

const ALL_EVENT_STATUSES: EventStatus[] = ["DRAFT", "PUBLISHED", "CANCELLED"];

export const eventService = {
  list(page = 0, size = 10, sort = "dateTime") {
    return api
      .get<Page<EventDTO>>("/api/events", { params: { page, size, sort } })
      .then((r) => r.data);
  },

  getById(id: number | string) {
    return api.get<EventDTO>(`/api/events/${id}`).then((r) => r.data);
  },

  /** Organizer/Staff: paginated list of the caller's own events, newest first. */
  getMine(page = 0, size = 10) {
    return api
      .get<Page<EventDTO>>("/api/events/mine", { params: { page, size } })
      .then((r) => r.data);
  },

  search(params: EventSearchParams) {
    return api.get<EventDTO[]>("/api/events/search", { params }).then((r) => r.data);
  },

  async searchAllStatuses(params: Omit<EventSearchParams, "status"> = {}): Promise<EventDTO[]> {
    const results = await Promise.all(
      ALL_EVENT_STATUSES.map((status) =>
        api
          .get<EventDTO[]>("/api/events/search", { params: { ...params, status } })
          .then((r) => r.data)
          .catch(() => [] as EventDTO[])
      )
    );
    const merged = new Map<number, EventDTO>();
    for (const list of results) {
      for (const event of list) merged.set(event.id, event);
    }
    return Array.from(merged.values());
  },

  create(payload: CreateEventRequest) {
    return api.post<EventDTO>("/api/events", payload).then((r) => r.data);
  },

  update(id: number | string, payload: UpdateEventRequest) {
    return api.put<EventDTO>(`/api/events/${id}`, payload).then((r) => r.data);
  },

  remove(id: number | string) {
    return api.delete<void>(`/api/events/${id}`).then((r) => r.data);
  },

  getSchedules(eventId: number | string) {
    return api.get<ScheduleDTO[]>(`/api/events/${eventId}/schedules`).then((r) => r.data);
  },

  addSchedule(eventId: number | string, payload: CreateScheduleRequest) {
    return api.post<ScheduleDTO>(`/api/events/${eventId}/schedules`, payload).then((r) => r.data);
  },

  createForOrganizer(payload: CreateEventForOrganizerRequest) {
    return api.post<EventDTO>("/api/admin/events", payload).then((r) => r.data);
  },
};