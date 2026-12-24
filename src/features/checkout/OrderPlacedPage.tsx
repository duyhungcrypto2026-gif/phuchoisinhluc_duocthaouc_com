import { Link, Navigate, useLocation } from "react-router";
import type { OrderReceipt } from "../../../shared/contracts";
import { site } from "../../../shared/site";
import { formatPrice } from "../../shared/format";
import { button } from "../../shared/ui/button";
import { usePageTitle } from "../../shared/usePageTitle";

export function OrderPlacedPage() {
  usePageTitle("Đã nhận đơn hàng");
  const receipt = useLocation().state as OrderReceipt | null;
  if (!receipt?.code) return <Navigate to="/" replace />;
  return (
    <div className="container-page max-w-xl pt-10">
      <h1 className="text-3xl md:text-4xl">Đã nhận đơn hàng</h1>
      <p className="mt-4 text-lg">
        Mã đơn của bạn là <strong className="whitespace-nowrap">{receipt.code}</strong>. Cửa hàng sẽ gọi để xác nhận trước khi giao.
      </p>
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
      <div className="mt-6 flex flex-wrap gap-3">
        <Link to="/san-pham" className={button.primary}>
          Xem thêm sản phẩm
        </Link>
        <a href={site.phone.href} className={button.outline}>
          Gọi {site.phone.label}
        </a>
      </div>
    </div>
  );
}
