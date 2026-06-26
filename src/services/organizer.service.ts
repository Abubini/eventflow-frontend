import { api } from "../lib/api";
import type { OrganizerRequestDTO, OrganizerRequestForm, Page, RequestStatus, ReviewRequest } from "../types";

export const organizerService = {
  submit(payload: OrganizerRequestForm) {
    return api.post<OrganizerRequestDTO>("/api/organizer-requests", payload).then((r) => r.data);
  },

  getMine(page = 0, size = 20) {
    return api
      .get<Page<OrganizerRequestDTO>>("/api/organizer-requests/mine", { params: { page, size } })
      .then((r) => r.data);
  },

  // Staff only
  listAll(status?: RequestStatus, page = 0, size = 20) {
    return api
      .get<Page<OrganizerRequestDTO>>("/api/admin/organizer-requests", {
        params: { status, page, size },
      })
      .then((r) => r.data);
  },

  getById(id: number | string) {
    return api.get<OrganizerRequestDTO>(`/api/admin/organizer-requests/${id}`).then((r) => r.data);
  },

  review(id: number | string, payload: ReviewRequest) {
    return api
      .post<OrganizerRequestDTO>(`/api/admin/organizer-requests/${id}/review`, payload)
      .then((r) => r.data);
  },
};
