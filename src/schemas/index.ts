import { z } from "zod";

// ── Projects ────────────────────────────────────────────────────────────────
export const projectSchema = z.object({
  name: z.string().min(1, "Name is required").max(100, "Max 100 characters"),
  status: z.enum(["active", "completed", "pending"]),
  ownerId: z.number().int().positive("Owner is required"),
});
export type ProjectFormValues = z.infer<typeof projectSchema>;

// ── Tasks ───────────────────────────────────────────────────────────────────
export const taskSchema = z.object({
  title: z.string().min(1, "Title is required").max(200, "Max 200 characters"),
  description: z.string().max(2000).nullable().optional(),
  status: z.enum(["todo", "in_progress", "review", "blocked", "done"]),
  priority: z.enum(["low", "medium", "high", "urgent"]),
  projectId: z.number().int().positive("Project is required"),
  assignedTo: z.number().int().positive("Assignee is required"),
  dueDate: z.string().nullable().optional(),
});
export type TaskFormValues = z.infer<typeof taskSchema>;

// ── Task detail edit (subset — no projectId change from the board) ───────────
export const taskEditSchema = z.object({
  title: z.string().min(1, "Title is required").max(200),
  description: z.string().max(2000).nullable().optional(),
  status: z.enum(["todo", "in_progress", "review", "blocked", "done"]),
  priority: z.enum(["low", "medium", "high", "urgent"]),
  assignedTo: z.number().int().positive("Assignee is required"),
  dueDate: z.string().nullable().optional(),
});
export type TaskEditFormValues = z.infer<typeof taskEditSchema>;

// ── Comments ────────────────────────────────────────────────────────────────
export const commentSchema = z.object({
  message: z.string().min(1, "Comment cannot be empty").max(1000),
});
export type CommentFormValues = z.infer<typeof commentSchema>;

// ── Users / Profiles ────────────────────────────────────────────────────────
export const PROFILE_ROLES = ["Admin", "Developer", "Designer", "Manager", "QA Engineer"] as const;

export const userSchema = z.object({
  name: z.string().min(1, "Name is required").max(100),
  email: z.string().email("Invalid email address"),
  role: z.string().min(1, "Role is required"),
  avatarUrl: z
    .string()
    .url("Must be a valid URL")
    .nullable()
    .optional()
    .or(z.literal("")),
});
export type UserFormValues = z.infer<typeof userSchema>;
