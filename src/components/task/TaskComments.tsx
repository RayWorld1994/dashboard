import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Send } from "lucide-react";
import type { TaskComment } from "../../types";
import { commentSchema, type CommentFormValues } from "../../schemas";

interface Props {
  taskId: number;
  comments: TaskComment[];
  loading?: boolean;
  onAdd: (message: string) => Promise<void>;
}

export default function TaskComments({ comments, loading, onAdd }: Props) {
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CommentFormValues>({ resolver: zodResolver(commentSchema) });

  async function submit({ message }: CommentFormValues) {
    setServerError(null);
    try {
      await onAdd(message);
      reset();
    } catch (err: unknown) {
      setServerError(err instanceof Error ? err.message : "Failed to add comment.");
    }
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Comment list */}
      {loading ? (
        <div className="space-y-3 animate-pulse">
          {[1, 2].map((i) => (
            <div key={i} className="h-14 bg-gray-100 dark:bg-gray-800 rounded-lg" />
          ))}
        </div>
      ) : comments.length === 0 ? (
        <p className="text-sm text-gray-400 dark:text-gray-500 text-center py-2">
          No comments yet. Be the first!
        </p>
      ) : (
        <div className="space-y-3">
          {comments.map((c) => (
            <div key={c.id} className="flex gap-2.5">
              {c.author?.avatarUrl ? (
                <img
                  src={c.author.avatarUrl}
                  alt={c.authorName}
                  className="w-7 h-7 rounded-full object-cover shrink-0 mt-0.5"
                />
              ) : (
                <div className="w-7 h-7 rounded-full bg-violet-600 flex items-center justify-center text-white text-[10px] font-semibold shrink-0 mt-0.5">
                  {c.authorName.slice(0, 2).toUpperCase()}
                </div>
              )}
              <div className="flex-1">
                <div className="flex items-baseline gap-2">
                  <span className="text-xs font-semibold text-gray-800 dark:text-gray-200">
                    {c.authorName}
                  </span>
                  <span className="text-[11px] text-gray-400 dark:text-gray-500">
                    {new Date(c.createdAt).toLocaleString()}
                  </span>
                </div>
                <p className="text-sm text-gray-700 dark:text-gray-300 mt-0.5 leading-relaxed">
                  {c.message}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Comment form */}
      <form onSubmit={handleSubmit(submit)} className="flex flex-col gap-2">
        <textarea
          {...register("message")}
          rows={2}
          placeholder="Add a comment…"
          className="w-full resize-none text-sm px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-violet-500"
        />
        {errors.message && (
          <p className="text-xs text-red-500">{errors.message.message}</p>
        )}
        {serverError && (
          <p className="text-xs text-red-500">{serverError}</p>
        )}
        <button
          type="submit"
          disabled={isSubmitting}
          className="self-end flex items-center gap-1.5 text-sm px-4 py-1.5 bg-violet-600 hover:bg-violet-700 text-white rounded-lg disabled:opacity-60 transition-colors"
        >
          <Send size={13} />
          {isSubmitting ? "Sending…" : "Comment"}
        </button>
      </form>
    </div>
  );
}
