import { apiFetch } from "../lib/api";
import type { Project } from "../types";
import type { ProjectFormValues } from "../schemas";

export const projectsApi = {
  getAll: () => apiFetch<Project[]>("/api/projects"),
  create: (data: ProjectFormValues) =>
    apiFetch<Project>("/api/projects", { method: "POST", body: data }),
  update: (id: number, data: Partial<ProjectFormValues>) =>
    apiFetch<Project>(`/api/projects/${id}`, { method: "PATCH", body: data }),
  delete: (id: number) =>
    apiFetch<void>(`/api/projects/${id}`, { method: "DELETE" }),
};
