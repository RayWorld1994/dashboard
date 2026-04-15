// A labelled form field wrapper that shows validation errors below the input.
import type { ReactNode } from "react";

interface FormFieldProps {
  label: string;
  error?: string;
  required?: boolean;
  children: ReactNode;
}

export default function FormField({ label, error, required, children }: FormFieldProps) {
  return (
    <div className="space-y-1">
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </label>
      {children}
      {error && <p className="text-xs text-red-600 dark:text-red-400">{error}</p>}
    </div>
  );
}

// Re-usable Tailwind classes for all text/select inputs.
// Call with `true` to add a red error border.
export function inputCls(hasError = false) {
  return [
    "w-full px-3 py-2 text-sm bg-white dark:bg-gray-700 border rounded-lg",
    "text-gray-900 dark:text-white placeholder-gray-400",
    "focus:outline-none focus:ring-2 transition",
    hasError
      ? "border-red-400 focus:ring-red-400"
      : "border-gray-300 dark:border-gray-600 focus:ring-violet-500",
  ].join(" ");
}
