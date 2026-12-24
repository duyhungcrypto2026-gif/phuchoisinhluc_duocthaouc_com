import { Link, Navigate, useLocation } from "react-router";
import type { OrderReceipt } from "../../../shared/contracts";
import { site } from "../../../shared/site";
import { button } from "../../shared/ui/button";
import { OrderLines } from "../../shared/ui/OrderLines";
import { usePageTitle } from "../../shared/usePageTitle";

export function OrderPlacedPage() {
  usePageTitle("Đã nhận đơn hàng");
  const receipt = useLocation().state as OrderReceipt | null;
  if (!receipt?.code) return <Navigate to="/" replace />;
  return (
    <div className="container-page max-w-xl pt-10">
      <h1 className="text-3xl md:text-4xl">Đã nhận đơn hàng</h1>
      <p className="mt-4 text-lg">
        Mã đơn của bạn là <strong className="whitespace-nowrap">{receipt.code}</strong>. {site.confirmation}
      </p>
      <p className="mt-2 text-muted">Lưu lại mã đơn để tra cứu tình trạng giao hàng.</p>
      <OrderLines receipt={receipt} />
      <div className="mt-6 flex flex-wrap gap-3">
        <Link to={`/tra-cuu-don?ma=${receipt.code}`} className={button.primary}>
          Tra cứu đơn này
        </Link>
        <a href={site.phone.href} className={button.outline}>
          Gọi {site.phone.label}
        </a>
      </div>
    </div>
  );
}
