import { api } from "../lib/api";
import type { Page, RoleUpdateRequest, UpdateProfileRequest, UserDTO } from "../types";

export const userService = {
  getProfile() {
    return api.get<UserDTO>("/api/users/me").then((r) => r.data);
  },

  updateProfile(payload: UpdateProfileRequest) {
    return api.put<UserDTO>("/api/users/me", payload).then((r) => r.data);
  },

  // Staff only
  listAll(page = 0, size = 20) {
    return api.get<Page<UserDTO>>("/api/admin/users", { params: { page, size } }).then((r) => r.data);
  },

  updateRole(id: number | string, payload: RoleUpdateRequest) {
    return api.patch<UserDTO>(`/api/admin/users/${id}/role`, payload).then((r) => r.data);
  },
};
