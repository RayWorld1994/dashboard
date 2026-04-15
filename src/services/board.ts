import { apiFetch } from "../lib/api";
import type { BoardData } from "../types";

export const boardApi = {
  getBoard: (projectId: number) =>
    apiFetch<BoardData>(`/api/projects/${projectId}/board`),
};
