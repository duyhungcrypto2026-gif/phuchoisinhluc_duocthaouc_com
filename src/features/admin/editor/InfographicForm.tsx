import { useId, useState } from "react";
import { INFOGRAPHIC_KINDS, type InfographicData, type InfographicKind } from "../../../../shared/rich-text";
import { infographicSchema } from "../../../../shared/rich-text-schema";
import { button } from "../../../shared/ui/button";

const EMPTY: InfographicData = { kind: "bars", title: "", unit: "", items: [{ label: "", value: "" }, { label: "", value: "" }] };
const HINTS: Record<InfographicKind, [string, string]> = {
  bars: ["Tên mục", "Số, ví dụ 25"],
  steps: ["Tên bước", "Giải thích ngắn"],
  numbers: ["Ý nghĩa của con số", "Con số, ví dụ 400"],
};
const input = "h-12 w-full rounded-md border border-line bg-white px-3";

/** Không dùng thẻ form vì trình soạn thảo luôn nằm trong form của bài. */
export function InfographicForm({ data = EMPTY, onSave, onClose }: { data?: InfographicData; onSave(data: InfographicData): void; onClose(): void }) {
  const id = useId();
  const [draft, setDraft] = useState(data);
  const [error, setError] = useState("");
  const change = (patch: Partial<InfographicData>) => setDraft((current) => ({ ...current, ...patch }));
  const changeItem = (position: number, patch: Partial<InfographicData["items"][number]>) => change({ items: draft.items.map((item, index) => (index === position ? { ...item, ...patch } : item)) });
  const save = () => {
    const result = infographicSchema.safeParse({ ...draft, items: draft.items.filter((item) => item.label.trim() || item.value.trim()) });
    if (result.success) onSave(result.data);
    else setError(result.error.issues[0]!.message);
  };
  const [labelHint, valueHint] = HINTS[draft.kind];
  return (
    <div className="grid gap-3 rounded-lg bg-mist p-4 text-base" onKeyDown={(event) => event.stopPropagation()}>
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor={`${id}-kind`} className="mb-1 block font-bold">
            Kiểu
          </label>
          <select id={`${id}-kind`} value={draft.kind} onChange={(event) => change({ kind: event.target.value as InfographicKind })} className={input}>
            {Object.entries(INFOGRAPHIC_KINDS).map(([kind, name]) => (
              <option key={kind} value={kind}>
                {name}
              </option>
            ))}
          </select>
        </div>
        {draft.kind !== "steps" && (
          <div>
            <label htmlFor={`${id}-unit`} className="mb-1 block font-bold">
              Đơn vị
            </label>
            <input id={`${id}-unit`} value={draft.unit} maxLength={30} placeholder="gam, phút, %" onChange={(event) => change({ unit: event.target.value })} className={input} />
          </div>
        )}
      </div>
      <div>
        <label htmlFor={`${id}-title`} className="mb-1 block font-bold">
          Tiêu đề
        </label>
        <input id={`${id}-title`} value={draft.title} maxLength={120} onChange={(event) => change({ title: event.target.value })} className={input} />
      </div>
      <ul className="grid gap-2">
        {draft.items.map((item, index) => (
          <li key={index} className="grid grid-cols-[1fr_1fr_auto] gap-2">
            <input aria-label={`${labelHint} ${index + 1}`} placeholder={labelHint} value={item.label} maxLength={120} onChange={(event) => changeItem(index, { label: event.target.value })} className={input} />
            <input aria-label={`Giá trị ${index + 1}`} placeholder={valueHint} value={item.value} maxLength={200} onChange={(event) => changeItem(index, { value: event.target.value })} className={input} />
            <button type="button" aria-label={`Bỏ mục ${index + 1}`} onClick={() => change({ items: draft.items.filter((_, position) => position !== index) })} className="min-h-12 px-2 text-danger underline underline-offset-4">
              Bỏ
            </button>
          </li>
        ))}
      </ul>
      {draft.items.length < 10 && (
        <button type="button" onClick={() => change({ items: [...draft.items, { label: "", value: "" }] })} className="min-h-11 justify-self-start font-bold text-forest underline underline-offset-4">
          Thêm mục
        </button>
      )}
      {error && (
        <p role="alert" className="text-danger">
          {error}
        </p>
      )}
      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={save} className={button.primary}>
          Xong
        </button>
        <button type="button" onClick={onClose} className={button.outline}>
          Bỏ qua
        </button>
      </div>
    </div>
  );
}
