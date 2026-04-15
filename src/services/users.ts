import { apiFetch } from "../lib/api";
import type { Profile } from "../types";
import type { UserFormValues } from "../schemas";

export const usersApi = {
  getAll: () => apiFetch<Profile[]>("/api/users"),
  create: (data: UserFormValues) =>
    apiFetch<Profile>("/api/users", { method: "POST", body: data }),
  update: (id: number, data: Partial<UserFormValues>) =>
    apiFetch<Profile>(`/api/users/${id}`, { method: "PATCH", body: data }),
  delete: (id: number) =>
    apiFetch<void>(`/api/users/${id}`, { method: "DELETE" }),
};
