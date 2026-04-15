import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Pencil, Trash2 } from "lucide-react";
import { taskSchema, type TaskFormValues } from "../schemas";
import { tasksApi } from "../services/tasks";
import { projectsApi } from "../services/projects";
import { usersApi } from "../services/users";
import type { Task, Project, Profile } from "../types";
import PageHeader from "../components/PageHeader";
import Modal from "../components/Modal";
import ConfirmDialog from "../components/ConfirmDialog";
import StatusBadge from "../components/StatusBadge";
import FormField, { inputCls } from "../components/FormField";
import { useAppSelector } from "../store/hooks";

// ── Task Form ──────────────────────────────────────────────────────────────

interface TaskFormProps {
  editing: Task | null;
  projects: Project[];
  users: Profile[];
  onSuccess: () => void;
  onClose: () => void;
}

function TaskForm({ editing, projects, users, onSuccess, onClose }: TaskFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
  } = useForm<TaskFormValues>({
    resolver: zodResolver(taskSchema),
    defaultValues: editing
      ? {
          title: editing.title,
          description: editing.description ?? "",
          status: editing.status,
          priority: editing.priority,
          projectId: editing.project.id,
          assignedTo: editing.assignee.id,
          dueDate: editing.dueDate ? editing.dueDate.slice(0, 10) : null,
        }
      : { title: "", description: "", status: "todo", priority: "medium", dueDate: null },
  });

  async function onSubmit(data: TaskFormValues) {
    try {
      if (editing) {
        await tasksApi.update(editing.id, data);
      } else {
        await tasksApi.create(data);
      }
      onSuccess();
    } catch (err) {
      setError("root", {
        message: err instanceof Error ? err.message : "Something went wrong.",
      });
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <FormField label="Title" error={errors.title?.message} required>
        <input
          {...register("title")}
          className={inputCls()}
          placeholder="e.g. Design login page"
        />
      </FormField>

      <FormField label="Description" error={errors.description?.message}>
        <textarea
          {...register("description")}
          rows={3}
          className={`${inputCls()} resize-none`}
          placeholder="Optional description…"
        />
      </FormField>

      <div className="grid grid-cols-2 gap-4">
        <FormField label="Status" error={errors.status?.message} required>
          <select {...register("status")} className={inputCls()}>
            <option value="todo">To Do</option>
            <option value="in_progress">In Progress</option>
            <option value="review">Review</option>
            <option value="blocked">Blocked</option>
            <option value="done">Done</option>
          </select>
        </FormField>

        <FormField label="Priority" error={errors.priority?.message} required>
          <select {...register("priority")} className={inputCls()}>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="urgent">Urgent</option>
          </select>
        </FormField>
      </div>

      <FormField label="Project" error={errors.projectId?.message} required>
        <select
          {...register("projectId", { valueAsNumber: true })}
          className={inputCls()}
          defaultValue={editing?.project.id ?? ""}
        >
          <option value="" disabled>Select project…</option>
          {projects.map((p) => (
            <option key={p.id} value={p.id}>{p.name}</option>
          ))}
        </select>
      </FormField>

      <FormField label="Assigned to" error={errors.assignedTo?.message} required>
        <select
          {...register("assignedTo", { valueAsNumber: true })}
          className={inputCls()}
          defaultValue={editing?.assignee.id ?? ""}
        >
          <option value="" disabled>Select user…</option>
          {users.map((u) => (
            <option key={u.id} value={u.id}>{u.name}</option>
          ))}
        </select>
      </FormField>

      <FormField label="Due date" error={errors.dueDate?.message}>
        <input {...register("dueDate")} type="date" className={inputCls()} />
      </FormField>

      {errors.root && (
        <p className="text-sm text-red-600 dark:text-red-400">{errors.root.message}</p>
      )}

      <div className="flex justify-end gap-3 pt-2">
        <button type="button" onClick={onClose} className="px-4 py-2 text-sm rounded-lg border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="px-4 py-2 text-sm rounded-lg bg-violet-600 hover:bg-violet-700 text-white font-medium transition-colors disabled:opacity-50"
        >
          {isSubmitting ? "Saving…" : editing ? "Save changes" : "Create task"}
        </button>
      </div>
    </form>
  );
}

// ── Status filter tabs ─────────────────────────────────────────────────────

const STATUS_TABS = [
  { label: "All", value: "" },
  { label: "Todo", value: "todo" },
  { label: "In Progress", value: "in_progress" },
  { label: "Done", value: "done" },
];

// ── Page ─────────────────────────────────────────────────────────────────────

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [users, setUsers] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Task | null>(null);
  const [deleting, setDeleting] = useState(false);

  const role = useAppSelector((s) => s.user.profile?.role);
  const isAdmin = role === "admin";

  async function load() {
    try {
      setError(null);
      const [t, p, u] = await Promise.all([
        tasksApi.getAll(),
        projectsApi.getAll(),
        usersApi.getAll(),
      ]);
      setTasks(t);
      setProjects(p);
      setUsers(u);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load data.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  const filtered = statusFilter ? tasks.filter((t) => t.status === statusFilter) : tasks;

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await tasksApi.delete(deleteTarget.id);
      setDeleteTarget(null);
      load();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Delete failed.");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <PageHeader
        title="Tasks"
        description="Track and manage work across all projects."
        action="New Task"
        onAction={() => { setEditing(null); setModalOpen(true); }}
      />

      {/* Status filter tabs */}
      <div className="flex gap-1 p-1 bg-gray-100 dark:bg-gray-800 rounded-lg w-fit">
        {STATUS_TABS.map((tab) => (
          <button
            key={tab.value}
            onClick={() => setStatusFilter(tab.value)}
            className={`px-4 py-1.5 text-sm rounded-md font-medium transition-colors ${
              statusFilter === tab.value
                ? "bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm"
                : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
            }`}
          >
            {tab.label}
            <span className="ml-1.5 text-xs text-gray-400 dark:text-gray-500">
              {tab.value ? tasks.filter((t) => t.status === tab.value).length : tasks.length}
            </span>
          </button>
        ))}
      </div>

      {loading && (
        <div className="flex justify-center py-16">
          <div className="w-8 h-8 border-4 border-violet-600 border-t-transparent rounded-full animate-spin" />
        </div>
      )}

      {error && (
        <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl text-red-700 dark:text-red-400 text-sm">
          {error}
        </div>
      )}

      {!loading && !error && filtered.length === 0 && (
        <div className="text-center py-16 text-gray-400 dark:text-gray-500 text-sm">
          {statusFilter ? `No ${statusFilter.replace("_", " ")} tasks.` : "No tasks yet."}
        </div>
      )}

      {!loading && filtered.length > 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-750">
                <th className="text-left px-5 py-3 font-medium text-gray-500 dark:text-gray-400">Title</th>
                <th className="text-left px-5 py-3 font-medium text-gray-500 dark:text-gray-400">Status</th>
                <th className="text-left px-5 py-3 font-medium text-gray-500 dark:text-gray-400">Priority</th>
                <th className="text-left px-5 py-3 font-medium text-gray-500 dark:text-gray-400">Project</th>
                <th className="text-left px-5 py-3 font-medium text-gray-500 dark:text-gray-400">Assignee</th>
                <th className="text-left px-5 py-3 font-medium text-gray-500 dark:text-gray-400">Due</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
              {filtered.map((t) => (
                <tr key={t.id} className="hover:bg-gray-50 dark:hover:bg-gray-750 transition-colors">
                  <td className="px-5 py-3 font-medium text-gray-900 dark:text-white max-w-xs truncate">
                    {t.title}
                  </td>
                  <td className="px-5 py-3"><StatusBadge value={t.status} /></td>
                  <td className="px-5 py-3"><StatusBadge value={t.priority} /></td>
                  <td className="px-5 py-3 text-gray-600 dark:text-gray-300">{t.project.name}</td>
                  <td className="px-5 py-3 text-gray-600 dark:text-gray-300">{t.assignee.name}</td>
                  <td className="px-5 py-3 text-gray-500 dark:text-gray-400 whitespace-nowrap">
                    {t.dueDate ? new Date(t.dueDate).toLocaleDateString() : "—"}
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => { setEditing(t); setModalOpen(true); }}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-violet-600 hover:bg-violet-50 dark:hover:bg-violet-900/20 transition-colors"
                        title="Edit"
                      >
                        <Pencil size={15} />
                      </button>
                      {isAdmin && (
                        <button
                          onClick={() => setDeleteTarget(t)}
                          className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                          title="Delete"
                        >
                          <Trash2 size={15} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        title={editing ? "Edit Task" : "New Task"}
        open={modalOpen}
        onClose={() => setModalOpen(false)}
      >
        <TaskForm
          editing={editing}
          projects={projects}
          users={users}
          onSuccess={() => { setModalOpen(false); load(); }}
          onClose={() => setModalOpen(false)}
        />
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete Task"
        message={`Delete "${deleteTarget?.title}"? This cannot be undone.`}
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
