import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { apiFetch } from "../lib/api";

// ---------------------------------------------------------------------------
// Types — these match what the backend returns
// ---------------------------------------------------------------------------

export interface Summary {
  totalProjects: number;
  activeTasks: number;
  completedTasks: number;
  totalUsers: number;
}

export interface Project {
  id: number;
  name: string;
  status: string;
  createdAt: string;
  owner: { id: number; name: string; avatarUrl: string | null };
  _count: { tasks: number };
}

export interface Task {
  id: number;
  title: string;
  status: string;
  priority: string;
  dueDate: string | null;
  createdAt: string;
  project: { id: number; name: string };
  assignee: { id: number; name: string; avatarUrl: string | null };
}

export interface DashboardUser {
  id: number;
  name: string;
  email: string;
  role: string;
  avatarUrl: string | null;
  createdAt: string;
}

export interface ActivityEntry {
  id: number;
  action: string;
  entityType: string;
  entityId: number;
  createdAt: string;
  user: { id: number; name: string; avatarUrl: string | null };
}

// ---------------------------------------------------------------------------
// Async thunks — one per API endpoint
// ---------------------------------------------------------------------------

// createAsyncThunk(actionName, asyncFunction)
// When you dispatch fetchSummary(), Redux automatically dispatches:
//   dashboardSlice/fetchSummary/pending   → loading starts
//   dashboardSlice/fetchSummary/fulfilled → success, payload = the data
//   dashboardSlice/fetchSummary/rejected  → failure, payload = error message

export const fetchSummary = createAsyncThunk("dashboard/fetchSummary", () =>
  apiFetch<Summary>("/api/dashboard/summary")
);

export const fetchProjects = createAsyncThunk("dashboard/fetchProjects", () =>
  apiFetch<Project[]>("/api/projects")
);

export const fetchTasks = createAsyncThunk("dashboard/fetchTasks", () =>
  apiFetch<Task[]>("/api/tasks")
);

export const fetchUsers = createAsyncThunk("dashboard/fetchUsers", () =>
  apiFetch<DashboardUser[]>("/api/users")
);

export const fetchActivity = createAsyncThunk("dashboard/fetchActivity", () =>
  apiFetch<ActivityEntry[]>("/api/activity")
);

// ---------------------------------------------------------------------------
// Slice
// ---------------------------------------------------------------------------

type Status = "idle" | "loading" | "succeeded" | "failed";

interface DashboardState {
  summary: Summary | null;
  projects: Project[];
  tasks: Task[];
  users: DashboardUser[];
  activity: ActivityEntry[];
  status: Status;
  error: string | null;
}

const initialState: DashboardState = {
  summary: null,
  projects: [],
  tasks: [],
  users: [],
  activity: [],
  status: "idle",
  error: null,
};

const dashboardSlice = createSlice({
  name: "dashboard",
  initialState,
  reducers: {},

  // extraReducers handles the actions dispatched by async thunks
  extraReducers: (builder) => {
    // Helper so we don't repeat the same loading/error pattern five times
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    function addFetchCases<T>(
      thunk: any,
      onFulfilled: (state: DashboardState, payload: T) => void
    ) {
      builder
        .addCase(thunk.pending, (state) => {
          state.status = "loading";
          state.error = null;
        })
        .addCase(thunk.fulfilled, (state, action) => {
          state.status = "succeeded";
          onFulfilled(state, action.payload as T);
        })
        .addCase(thunk.rejected, (state, action) => {
          state.status = "failed";
          state.error = action.error.message ?? "Unknown error";
        });
    }

    addFetchCases<Summary>(fetchSummary, (state, data) => {
      state.summary = data;
    });
    addFetchCases<Project[]>(fetchProjects, (state, data) => {
      state.projects = data;
    });
    addFetchCases<Task[]>(fetchTasks, (state, data) => {
      state.tasks = data;
    });
    addFetchCases<DashboardUser[]>(fetchUsers, (state, data) => {
      state.users = data;
    });
    addFetchCases<ActivityEntry[]>(fetchActivity, (state, data) => {
      state.activity = data;
    });
  },
});

export default dashboardSlice.reducer;
