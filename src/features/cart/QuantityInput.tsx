import { MAX_QUANTITY } from "../../../shared/constants";
import { MinusIcon, PlusIcon } from "../../shared/ui/icons";

type Props = { value: number; onChange(value: number): void; label: string };

export function QuantityInput({ value, onChange, label }: Props) {
  const step = "grid size-11 place-items-center disabled:opacity-30";
  return (
    <div role="group" aria-label={label} className="inline-flex items-center rounded-md border border-line">
      <button type="button" className={step} disabled={value <= 1} onClick={() => onChange(value - 1)} aria-label="Bớt một">
        <MinusIcon className="size-4" />
      </button>
      <output className="w-8 text-center font-bold tabular-nums">{value}</output>
      <button type="button" className={step} disabled={value >= MAX_QUANTITY} onClick={() => onChange(value + 1)} aria-label="Thêm một">
        <PlusIcon className="size-4" />
      </button>
    </div>
  );
}
