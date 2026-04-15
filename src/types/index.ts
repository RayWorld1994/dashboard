export interface Profile {
  id: number;
  name: string;
  email: string;
  role: string;
  avatarUrl: string | null;
  createdAt: string;
}

export interface Project {
  id: number;
  name: string;
  status: "active" | "completed" | "pending";
  createdAt: string;
  owner: { id: number; name: string; avatarUrl: string | null };
  _count: { tasks: number };
}

export type TaskStatus = "todo" | "in_progress" | "review" | "blocked" | "done";
export type TaskPriority = "low" | "medium" | "high" | "urgent";

export interface Task {
  id: number;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string | null;
  createdAt: string;
  updatedAt: string;
  project: { id: number; name: string };
  assignee: { id: number; name: string; avatarUrl: string | null };
  _count?: { comments: number; history: number };
}

export interface TaskComment {
  id: number;
  taskId: number;
  authorId: number | null;
  authorName: string;
  author: { id: number; name: string; avatarUrl: string | null } | null;
  message: string;
  createdAt: string;
}

export interface TaskHistoryEntry {
  id: number;
  taskId: number;
  actorName: string;
  user: { id: number; name: string; avatarUrl: string | null } | null;
  action: string;
  field: string | null;
  oldValue: string | null;
  newValue: string | null;
  createdAt: string;
}

export interface BoardData {
  project: Project;
  tasks: Task[];
}

export interface ActivityEntry {
  id: number;
  action: string;
  entityType: string;
  entityId: number;
  createdAt: string;
  user: { id: number; name: string; avatarUrl: string | null };
}

export interface Summary {
  totalProjects: number;
  activeTasks: number;
  completedTasks: number;
  totalUsers: number;
}
