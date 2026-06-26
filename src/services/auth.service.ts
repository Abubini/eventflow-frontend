import { api } from "../lib/api";
import type { LoginRequest, RegisterRequest, TokenResponse, UserDTO } from "../types";

export const authService = {
  register(payload: RegisterRequest) {
    return api.post<UserDTO>("/api/auth/register", payload).then((r) => r.data);
  },

  login(payload: LoginRequest) {
    return api.post<TokenResponse>("/api/auth/login", payload).then((r) => r.data);
  },

  logout() {
    return api.post<void>("/api/auth/logout").then((r) => r.data);
  },
};
