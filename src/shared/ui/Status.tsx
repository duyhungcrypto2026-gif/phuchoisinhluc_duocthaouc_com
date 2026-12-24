import type { ReactNode } from "react";
import { button } from "./button";

export function Loading() {
  return (
    <p role="status" className="py-16 text-center text-muted">
      Đang tải...
    </p>
  );
}

export function Notice({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="mx-auto max-w-md py-16 text-center">
      <h1 className="text-2xl">{title}</h1>
      {children && <div className="mt-4 text-muted">{children}</div>}
    </div>
  );
}

export function LoadError({ error, onRetry }: { error: Error; onRetry(): void }) {
  return (
    <div role="alert" className="mx-auto max-w-md py-16 text-center">
      <p>{error.message}</p>
      <button type="button" onClick={onRetry} className={`mt-4 ${button.outline}`}>
        Thử lại
      </button>
    </div>
  );
}
