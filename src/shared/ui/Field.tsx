import type { InputHTMLAttributes } from "react";

export function Field({ name, label, error, ...input }: { name: string; label: string; error?: string } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <label htmlFor={name} className="mb-1 block font-bold">
        {label}
      </label>
      <input {...input} id={name} name={name} aria-invalid={Boolean(error)} aria-describedby={error ? `${name}-error` : undefined} className={`h-12 w-full rounded-md border bg-white px-4 ${error ? "border-danger" : "border-line"}`} />
      {error && (
        <p id={`${name}-error`} className="mt-1 text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
