type Props = { label: string; checked: boolean; disabled?: boolean; onChange(value: boolean): void };

export function Toggle({ label, checked, disabled, onChange }: Props) {
  return (
    <label className="flex min-h-11 items-center gap-2">
      <input type="checkbox" checked={checked} disabled={disabled} onChange={(event) => onChange(event.target.checked)} className="size-5 shrink-0 accent-forest" />
      {label}
    </label>
  );
}
