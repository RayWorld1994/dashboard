import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Pencil, Trash2, ShieldCheck } from "lucide-react";
import { userSchema, PROFILE_ROLES, type UserFormValues } from "../schemas";
import { usersApi } from "../services/users";
import type { Profile } from "../types";
import PageHeader from "../components/PageHeader";
import Modal from "../components/Modal";
import ConfirmDialog from "../components/ConfirmDialog";
import FormField, { inputCls } from "../components/FormField";
import { useAppSelector } from "../store/hooks";

// ── User Form ──────────────────────────────────────────────────────────────

interface UserFormProps {
  editing: Profile | null;
  onSuccess: () => void;
  onClose: () => void;
}

function UserForm({ editing, onSuccess, onClose }: UserFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
  } = useForm<UserFormValues>({
    resolver: zodResolver(userSchema),
    defaultValues: editing
      ? {
          name: editing.name,
          email: editing.email,
          role: editing.role,
          avatarUrl: editing.avatarUrl ?? "",
        }
      : { name: "", email: "", role: "Developer", avatarUrl: "" },
  });

  async function onSubmit(data: UserFormValues) {
    // Normalise empty string → null for optional avatarUrl
    const payload = { ...data, avatarUrl: data.avatarUrl || null };
    try {
      if (editing) {
        await usersApi.update(editing.id, payload);
      } else {
        await usersApi.create(payload);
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
      <FormField label="Full name" error={errors.name?.message} required>
        <input {...register("name")} className={inputCls()} placeholder="Jane Smith" />
      </FormField>

      <FormField label="Email" error={errors.email?.message} required>
        <input
          {...register("email")}
          type="email"
          className={inputCls()}
          placeholder="jane@example.com"
        />
      </FormField>

      <FormField label="Role" error={errors.role?.message} required>
        <select {...register("role")} className={inputCls()}>
          {PROFILE_ROLES.map((r) => (
            <option key={r} value={r}>{r}</option>
          ))}
        </select>
      </FormField>

      <FormField label="Avatar URL" error={errors.avatarUrl?.message}>
        <input
          {...register("avatarUrl")}
          className={inputCls()}
          placeholder="https://example.com/avatar.png (optional)"
        />
      </FormField>

      {errors.root && (
        <p className="text-sm text-red-600 dark:text-red-400">{errors.root.message}</p>
      )}

      <div className="flex justify-end gap-3 pt-2">
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 text-sm rounded-lg border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="px-4 py-2 text-sm rounded-lg bg-violet-600 hover:bg-violet-700 text-white font-medium transition-colors disabled:opacity-50"
        >
          {isSubmitting ? "Saving…" : editing ? "Save changes" : "Add user"}
        </button>
      </div>
    </form>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function UsersPage() {
  const [users, setUsers] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Profile | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Profile | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loggedInRole = useAppSelector((s) => s.user.profile?.role);
  const isAdmin = loggedInRole === "admin";

  async function load() {
    try {
      setError(null);
      setUsers(await usersApi.getAll());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load users.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await usersApi.delete(deleteTarget.id);
      setDeleteTarget(null);
      load();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Delete failed.");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <PageHeader
        title="Users"
        description="Manage team members and their roles."
        action={isAdmin ? "Add User" : undefined}
        onAction={isAdmin ? () => { setEditing(null); setModalOpen(true); } : undefined}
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

      {!loading && !error && users.length === 0 && (
        <div className="text-center py-16 text-gray-400 dark:text-gray-500 text-sm">
          No users yet.
        </div>
      )}

      {!loading && users.length > 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-750">
                <th className="text-left px-5 py-3 font-medium text-gray-500 dark:text-gray-400">User</th>
                <th className="text-left px-5 py-3 font-medium text-gray-500 dark:text-gray-400">Email</th>
                <th className="text-left px-5 py-3 font-medium text-gray-500 dark:text-gray-400">Role</th>
                <th className="text-left px-5 py-3 font-medium text-gray-500 dark:text-gray-400">Joined</th>
                {isAdmin && <th className="px-5 py-3" />}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-gray-50 dark:hover:bg-gray-750 transition-colors">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      {/* Avatar with initials fallback */}
                      {u.avatarUrl ? (
                        <img src={u.avatarUrl} alt={u.name} className="w-8 h-8 rounded-full object-cover" />
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-violet-600 flex items-center justify-center text-white text-xs font-semibold">
                          {u.name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase()}
                        </div>
                      )}
                      <span className="font-medium text-gray-900 dark:text-white">{u.name}</span>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-gray-600 dark:text-gray-300">{u.email}</td>
                  <td className="px-5 py-3">
                    <span className="inline-flex items-center gap-1 text-gray-600 dark:text-gray-300">
                      {u.role === "Admin" && <ShieldCheck size={14} className="text-violet-500" />}
                      {u.role}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-gray-500 dark:text-gray-400">
                    {new Date(u.createdAt).toLocaleDateString()}
                  </td>
                  {isAdmin && (
                    <td className="px-5 py-3">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => { setEditing(u); setModalOpen(true); }}
                          className="p-1.5 rounded-lg text-gray-400 hover:text-violet-600 hover:bg-violet-50 dark:hover:bg-violet-900/20 transition-colors"
                          title="Edit"
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          onClick={() => setDeleteTarget(u)}
                          className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                          title="Delete"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        title={editing ? "Edit User" : "Add User"}
        open={modalOpen}
        onClose={() => setModalOpen(false)}
      >
        <UserForm
          editing={editing}
          onSuccess={() => { setModalOpen(false); load(); }}
          onClose={() => setModalOpen(false)}
        />
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete User"
        message={`Remove "${deleteTarget?.name}" from the team? Their tasks will be unassigned. This cannot be undone.`}
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
