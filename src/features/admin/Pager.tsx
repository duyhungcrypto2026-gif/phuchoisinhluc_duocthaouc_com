import { button } from "../../shared/ui/button";

export function Pager({ page, pageSize, total, onChange }: { page: number; pageSize: number; total: number; onChange(page: number): void }) {
  const last = Math.ceil(total / pageSize);
  if (last <= 1) return null;
  return (
    <div className="mt-6 flex items-center justify-center gap-4">
      <button type="button" disabled={page <= 1} onClick={() => onChange(page - 1)} className={button.outline}>
        Trước
      </button>
      <span className="tabular-nums">
        {page}/{last}
      </span>
      <button type="button" disabled={page >= last} onClick={() => onChange(page + 1)} className={button.outline}>
        Sau
      </button>
    </div>
  );
}
