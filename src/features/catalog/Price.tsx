import type { PublicProductSummary } from "../../../shared/contracts";
import { formatPrice } from "../../shared/format";

export function Price({ product, className = "" }: { product: PublicProductSummary; className?: string }) {
  if (product.price === undefined) return null;
  return (
    <p className={`flex flex-wrap items-baseline gap-x-2 tabular-nums ${className}`}>
      <strong>{formatPrice(product.price)}</strong>
      {product.compareAtPrice && (
        <s className="text-[0.85em] text-muted">
          <span className="sr-only">Giá gốc </span>
          {formatPrice(product.compareAtPrice)}
        </s>
      )}
    </p>
  );
}
