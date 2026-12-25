import type { TextareaHTMLAttributes } from "react";

export function TextArea({ name, label, hint, error, ...input }: { name: string; label: string; hint?: string; error?: string } & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const describedBy = [hint && `${name}-hint`, error && `${name}-error`].filter(Boolean).join(" ");
  return (
    <div>
      <label htmlFor={name} className="mb-1 block font-bold">
        {label}
      </label>
      {hint && (
        <p id={`${name}-hint`} className="mb-1 text-muted">
          {hint}
        </p>
      )}
      <textarea {...input} id={name} name={name} aria-invalid={Boolean(error)} aria-describedby={describedBy || undefined} className={`block w-full rounded-md border bg-white px-4 py-3 leading-relaxed ${error ? "border-danger" : "border-line"}`} />
      {error && (
        <p id={`${name}-error`} className="mt-1 text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
