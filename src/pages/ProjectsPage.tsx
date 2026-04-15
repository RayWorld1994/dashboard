import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link } from "react-router-dom";
import { Pencil, Trash2, LayoutDashboard } from "lucide-react";
import { projectSchema, type ProjectFormValues } from "../schemas";
import { projectsApi } from "../services/projects";
import { usersApi } from "../services/users";
import type { Project, Profile } from "../types";
import PageHeader from "../components/PageHeader";
import Modal from "../components/Modal";
import ConfirmDialog from "../components/ConfirmDialog";
import StatusBadge from "../components/StatusBadge";
import FormField, { inputCls } from "../components/FormField";
import { useAppSelector } from "../store/hooks";

// ── Project Form ─────────────────────────────────────────────────────────────

interface ProjectFormProps {
  editing: Project | null;
  owners: Profile[];
  onSuccess: () => void;
  onClose: () => void;
}

function ProjectForm({ editing, owners, onSuccess, onClose }: ProjectFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
    setValue,
  } = useForm<ProjectFormValues>({
    resolver: zodResolver(projectSchema),
    defaultValues: editing
      ? { name: editing.name, status: editing.status, ownerId: editing.owner.id }
      : { name: "", status: "active", ownerId: undefined },
  });

  // react-hook-form registers ownerId as a string from <select>;
  // we coerce it to number with valueAsNumber.
  useEffect(() => {
    if (editing) setValue("ownerId", editing.owner.id);
  }, [editing, setValue]);

  async function onSubmit(data: ProjectFormValues) {
    try {
      if (editing) {
        await projectsApi.update(editing.id, data);
      } else {
        await projectsApi.create(data);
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
      <FormField label="Project name" error={errors.name?.message} required>
        <input
          {...register("name")}
          className={inputCls()}
          placeholder="e.g. Marketing Platform"
        />
      </FormField>

      <FormField label="Status" error={errors.status?.message} required>
        <select {...register("status")} className={inputCls()}>
          <option value="active">Active</option>
          <option value="pending">Pending</option>
          <option value="completed">Completed</option>
        </select>
      </FormField>

      <FormField label="Owner" error={errors.ownerId?.message} required>
        <select
          {...register("ownerId", { valueAsNumber: true })}
          className={inputCls()}
          defaultValue={editing?.owner.id ?? ""}
        >
          <option value="" disabled>
            Select owner…
          </option>
          {owners.map((u) => (
            <option key={u.id} value={u.id}>
              {u.name}
            </option>
          ))}
        </select>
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
          {isSubmitting ? "Saving…" : editing ? "Save changes" : "Create project"}
        </button>
      </div>
    </form>
  );
}

// ── Page ─────────────────────────────────────────────────────────────────────

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [owners, setOwners] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Project | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Project | null>(null);
  const [deleting, setDeleting] = useState(false);

  const role = useAppSelector((s) => s.user.profile?.role);
  const isAdmin = role === "admin";

  async function load() {
    try {
      setError(null);
      const [p, u] = await Promise.all([projectsApi.getAll(), usersApi.getAll()]);
      setProjects(p);
      setOwners(u);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load data.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  function openCreate() {
    setEditing(null);
    setModalOpen(true);
  }

  function openEdit(project: Project) {
    setEditing(project);
    setModalOpen(true);
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await projectsApi.delete(deleteTarget.id);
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
        title="Projects"
        description="Manage all projects and their statuses."
        action="New Project"
        onAction={openCreate}
      />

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

      {!loading && !error && projects.length === 0 && (
        <div className="text-center py-16 text-gray-400 dark:text-gray-500 text-sm">
          No projects yet. Click "New Project" to get started.
        </div>
      )}

      {!loading && projects.length > 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-750">
                <th className="text-left px-5 py-3 font-medium text-gray-500 dark:text-gray-400">Name</th>
                <th className="text-left px-5 py-3 font-medium text-gray-500 dark:text-gray-400">Status</th>
                <th className="text-left px-5 py-3 font-medium text-gray-500 dark:text-gray-400">Owner</th>
                <th className="text-left px-5 py-3 font-medium text-gray-500 dark:text-gray-400">Tasks</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
              {projects.map((p) => (
                <tr key={p.id} className="hover:bg-gray-50 dark:hover:bg-gray-750 transition-colors">
                  <td className="px-5 py-3 font-medium text-gray-900 dark:text-white">{p.name}</td>
                  <td className="px-5 py-3"><StatusBadge value={p.status} /></td>
                  <td className="px-5 py-3 text-gray-600 dark:text-gray-300">{p.owner.name}</td>
                  <td className="px-5 py-3 text-gray-500 dark:text-gray-400">{p._count.tasks}</td>
                  <td className="px-5 py-3">
                    <div className="flex items-center justify-end gap-2">
                      <Link
                        to={`/projects/${p.id}/board`}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-violet-600 hover:bg-violet-50 dark:hover:bg-violet-900/20 transition-colors"
                        title="Open board"
                      >
                        <LayoutDashboard size={15} />
                      </Link>
                      <button
                        onClick={() => openEdit(p)}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-violet-600 hover:bg-violet-50 dark:hover:bg-violet-900/20 transition-colors"
                        title="Edit"
                      >
                        <Pencil size={15} />
                      </button>
                      {isAdmin && (
                        <button
                          onClick={() => setDeleteTarget(p)}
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
        title={editing ? "Edit Project" : "New Project"}
        open={modalOpen}
        onClose={() => setModalOpen(false)}
      >
        <ProjectForm
          editing={editing}
          owners={owners}
          onSuccess={() => { setModalOpen(false); load(); }}
          onClose={() => setModalOpen(false)}
        />
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete Project"
        message={`Delete "${deleteTarget?.name}"? All its tasks will also be removed. This cannot be undone.`}
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
