import { useEffect, useState, useCallback } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { X, Save } from "lucide-react";
import { taskEditSchema, type TaskEditFormValues } from "../../schemas";
import { tasksApi } from "../../services/tasks";
import type { Task, TaskComment, TaskHistoryEntry, Profile } from "../../types";
import FormField, { inputCls } from "../FormField";
import StatusBadge from "../StatusBadge";
import TaskComments from "./TaskComments";
import TaskHistoryList from "./TaskHistoryList";

type Tab = "details" | "comments" | "history";

interface Props {
  task: Task;
  users: Profile[];
  onClose: () => void;
  onUpdate: (updated: Task) => void;
}

export default function TaskDetailPanel({ task, users, onClose, onUpdate }: Props) {
  const [tab, setTab] = useState<Tab>("details");
  const [comments, setComments] = useState<TaskComment[]>([]);
  const [history, setHistory] = useState<TaskHistoryEntry[]>([]);
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<TaskEditFormValues>({
    resolver: zodResolver(taskEditSchema),
    defaultValues: {
      title: task.title,
      description: task.description ?? "",
      status: task.status,
      priority: task.priority,
      assignedTo: task.assignee.id,
      dueDate: task.dueDate ? task.dueDate.slice(0, 10) : "",
    },
  });

  // Re-seed form when task changes (e.g. after a status drag on the board).
  useEffect(() => {
    reset({
      title: task.title,
      description: task.description ?? "",
      status: task.status,
      priority: task.priority,
      assignedTo: task.assignee.id,
      dueDate: task.dueDate ? task.dueDate.slice(0, 10) : "",
    });
  }, [task, reset]);

  const loadComments = useCallback(async () => {
    setCommentsLoading(true);
    try {
      setComments(await tasksApi.getComments(task.id));
    } finally {
      setCommentsLoading(false);
    }
  }, [task.id]);

  const loadHistory = useCallback(async () => {
    setHistoryLoading(true);
    try {
      setHistory(await tasksApi.getHistory(task.id));
    } finally {
      setHistoryLoading(false);
    }
  }, [task.id]);

  // Load sub-resources lazily when the tab is first opened.
  useEffect(() => {
    if (tab === "comments") loadComments();
    if (tab === "history") loadHistory();
  }, [tab, loadComments, loadHistory]);

  async function onSubmit(values: TaskEditFormValues) {
    setSaveError(null);
    try {
      const updated = await tasksApi.update(task.id, {
        title: values.title,
        description: values.description ?? null,
        status: values.status,
        priority: values.priority,
        assignedTo: Number(values.assignedTo),
        dueDate: values.dueDate || null,
      });
      onUpdate(updated);
      // Refresh history after edit
      if (tab === "history") loadHistory();
    } catch (err: unknown) {
      setSaveError(err instanceof Error ? err.message : "Failed to save.");
    }
  }

  async function handleAddComment(message: string) {
    const newComment = await tasksApi.addComment(task.id, message);
    setComments((prev) => [...prev, newComment]);
  }

  const tabs: { id: Tab; label: string; badge?: number }[] = [
    { id: "details", label: "Details" },
    { id: "comments", label: "Comments", badge: task._count?.comments },
    { id: "history", label: "History", badge: task._count?.history },
  ];

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/20 dark:bg-black/40 z-30"
        onClick={onClose}
      />

      {/* Panel */}
      <div className="fixed right-0 top-0 h-full w-full max-w-lg bg-white dark:bg-gray-900 shadow-2xl z-40 flex flex-col overflow-hidden animate-slide-in-right">
        {/* Header */}
        <div className="flex items-start gap-3 px-6 py-4 border-b border-gray-200 dark:border-gray-800 shrink-0">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <StatusBadge value={task.status} type="status" />
              <StatusBadge value={task.priority} type="priority" />
            </div>
            <p className="text-xs text-gray-400 dark:text-gray-500">
              {task.project.name}
            </p>
          </div>
          <button
            onClick={onClose}
            className="shrink-0 p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-200 dark:border-gray-800 shrink-0 px-6">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`relative py-3 px-1 mr-6 text-sm font-medium border-b-2 transition-colors ${
                tab === t.id
                  ? "border-violet-600 text-violet-600"
                  : "border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
              }`}
            >
              {t.label}
              {t.badge !== undefined && t.badge > 0 && (
                <span className="ml-1.5 text-[11px] bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400 px-1.5 py-0.5 rounded-full">
                  {t.badge}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {/* ── Details tab ────────────────────────────────── */}
          {tab === "details" && (
            <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
              <FormField label="Title" error={errors.title?.message}>
                <input
                  {...register("title")}
                  className={inputCls(!!errors.title)}
                />
              </FormField>

              <FormField label="Description" error={errors.description?.message}>
                <textarea
                  {...register("description")}
                  rows={4}
                  className={`${inputCls(!!errors.description)} resize-none`}
                  placeholder="Add a description…"
                />
              </FormField>

              <div className="grid grid-cols-2 gap-4">
                <FormField label="Status" error={errors.status?.message}>
                  <select {...register("status")} className={inputCls(!!errors.status)}>
                    <option value="todo">To Do</option>
                    <option value="in_progress">In Progress</option>
                    <option value="review">Review</option>
                    <option value="blocked">Blocked</option>
                    <option value="done">Done</option>
                  </select>
                </FormField>

                <FormField label="Priority" error={errors.priority?.message}>
                  <select {...register("priority")} className={inputCls(!!errors.priority)}>
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </FormField>
              </div>

              <FormField label="Assigned to" error={errors.assignedTo?.message}>
                <select
                  {...register("assignedTo", { valueAsNumber: true })}
                  className={inputCls(!!errors.assignedTo)}
                >
                  {users.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name}
                    </option>
                  ))}
                </select>
              </FormField>

              <FormField label="Due date" error={errors.dueDate?.message}>
                <input
                  type="date"
                  {...register("dueDate")}
                  className={inputCls(!!errors.dueDate)}
                />
              </FormField>

              {saveError && (
                <p className="text-sm text-red-500 bg-red-50 dark:bg-red-900/20 px-3 py-2 rounded-lg">
                  {saveError}
                </p>
              )}

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={isSubmitting || !isDirty}
                  className="flex items-center gap-2 px-4 py-2 bg-violet-600 hover:bg-violet-700 text-white text-sm font-medium rounded-lg disabled:opacity-50 transition-colors"
                >
                  <Save size={14} />
                  {isSubmitting ? "Saving…" : "Save changes"}
                </button>
              </div>
            </form>
          )}

          {/* ── Comments tab ────────────────────────────────── */}
          {tab === "comments" && (
            <TaskComments
              taskId={task.id}
              comments={comments}
              loading={commentsLoading}
              onAdd={handleAddComment}
            />
          )}

          {/* ── History tab ─────────────────────────────────── */}
          {tab === "history" && (
            <TaskHistoryList entries={history} loading={historyLoading} />
          )}
        </div>
      </div>
    </>
  );
}
