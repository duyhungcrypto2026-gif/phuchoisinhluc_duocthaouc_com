import type { OrderReceipt } from "../../../shared/contracts";
import { formatPrice } from "../format";

export function OrderLines({ receipt }: { receipt: Pick<OrderReceipt, "lines" | "total"> }) {
  return (
    <>
      <ul className="mt-6 space-y-2 border-y border-line py-4">
        {receipt.lines.map((line) => (
          <li key={line.slug} className="flex justify-between gap-4">
            <span>
              {line.name} <span className="text-muted">x{line.quantity}</span>
            </span>
            <span className="tabular-nums">{formatPrice(line.unitPrice * line.quantity)}</span>
          </li>
        ))}
      </ul>
      <p className="mt-4 flex items-baseline justify-between">
        Tạm tính <strong className="text-2xl tabular-nums">{formatPrice(receipt.total)}</strong>
      </p>
    </>
  );
}
