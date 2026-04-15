import { apiFetch } from "../lib/api";
import type { Task, TaskComment, TaskHistoryEntry } from "../types";
import type { TaskFormValues, TaskEditFormValues } from "../schemas";

export const tasksApi = {
  getAll: () => apiFetch<Task[]>("/api/tasks"),
  getById: (id: number) => apiFetch<Task & { comments: TaskComment[]; history: TaskHistoryEntry[] }>(`/api/tasks/${id}`),
  create: (data: TaskFormValues) =>
    apiFetch<Task>("/api/tasks", { method: "POST", body: data }),
  update: (id: number, data: Partial<TaskFormValues> | Partial<TaskEditFormValues>) =>
    apiFetch<Task>(`/api/tasks/${id}`, { method: "PATCH", body: data }),
  delete: (id: number) =>
    apiFetch<void>(`/api/tasks/${id}`, { method: "DELETE" }),
  getComments: (id: number) =>
    apiFetch<TaskComment[]>(`/api/tasks/${id}/comments`),
  addComment: (id: number, message: string) =>
    apiFetch<TaskComment>(`/api/tasks/${id}/comments`, { method: "POST", body: { message } }),
  getHistory: (id: number) =>
    apiFetch<TaskHistoryEntry[]>(`/api/tasks/${id}/history`),
};
