import { chartValue, type InfographicData } from "../../../shared/rich-text";

/** Biểu đồ và sơ đồ trong bài. Dựng bằng chữ thật nên đọc rõ trên điện thoại, tìm kiếm được và trình đọc màn hình đọc được. */
export function Infographic({ data }: { data: InfographicData }) {
  return (
    <figure className="rounded-lg border border-line bg-cream p-4 text-base sm:p-6">
      <figcaption className="mb-4 font-heading text-xl leading-snug">{data.title}</figcaption>
      {data.kind === "bars" && <Bars data={data} />}
      {data.kind === "steps" && <Steps data={data} />}
      {data.kind === "numbers" && <Numbers data={data} />}
    </figure>
  );
}

function Bars({ data: { items, unit } }: { data: InfographicData }) {
  const largest = Math.max(...items.map((item) => chartValue(item.value) || 0), Number.MIN_VALUE);
  return (
    <ul className="space-y-3">
      {items.map(({ label, value }, index) => (
        <li key={index}>
          <span className="flex items-baseline justify-between gap-4">
            <span>{label}</span>
            <strong className="shrink-0 tabular-nums">{`${value} ${unit}`.trim()}</strong>
          </span>
          <span aria-hidden className="mt-1 block h-3 border-l border-muted">
            <span className="block h-full min-w-0.5 rounded-r bg-forest" style={{ width: `${((chartValue(value) || 0) / largest) * 100}%` }} />
          </span>
        </li>
      ))}
    </ul>
  );
}

function Steps({ data: { items } }: { data: InfographicData }) {
  return (
    <ol className="space-y-4">
      {items.map(({ label, value }, index) => (
        <li key={index} className="flex gap-3">
          <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-full bg-forest font-bold text-white">
            {index + 1}
          </span>
          <span className="pt-1">
            <strong className="block leading-snug">{label}</strong>
            {value}
          </span>
        </li>
      ))}
    </ol>
  );
}

function Numbers({ data: { items, unit } }: { data: InfographicData }) {
  return (
    <ul className="grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-3">
      {items.map(({ label, value }, index) => (
        <li key={index}>
          <strong className="block font-heading text-3xl font-medium leading-tight text-forest">
            {value}
            {unit && <span className="text-lg"> {unit}</span>}
          </strong>
          {label}
        </li>
      ))}
    </ul>
  );
}
