import { Link } from "react-router";
import { formatPrice } from "../../shared/format";
import { button } from "../../shared/ui/button";
import { TrashIcon } from "../../shared/ui/icons";
import { ProductImage } from "../../shared/ui/ProductImage";
import { LoadError, Loading, Notice } from "../../shared/ui/Status";
import { usePageTitle } from "../../shared/usePageTitle";
import { cartActions, useCartLines } from "./cart-store";
import { QuantityInput } from "./QuantityInput";

export function CartPage() {
  usePageTitle("Giỏ hàng");
  const { query, lines, isEmpty, unavailable, total } = useCartLines();

  if (isEmpty)
    return (
      <Notice title="Giỏ hàng đang trống">
        <Link to="/san-pham" className={button.primary}>
          Xem sản phẩm
        </Link>
      </Notice>
    );
  if (query.isPending) return <Loading />;
  if (query.isError) return <LoadError error={query.error} onRetry={query.refetch} />;

  return (
    <div className="container-page pt-6 md:pt-10">
      <h1 className="text-3xl md:text-4xl">Giỏ hàng</h1>
      {unavailable.length > 0 && (
        <div role="alert" className="mt-4 flex flex-wrap items-center gap-3 rounded-md bg-mist p-4">
          <p className="flex-1">{unavailable.length} sản phẩm trong giỏ đã ngừng bán.</p>
          <button type="button" onClick={() => cartActions.remove(...unavailable)} className={button.outline}>
            Bỏ khỏi giỏ
          </button>
        </div>
      )}
      <div className="mt-6 grid items-start gap-8 lg:grid-cols-[1fr_20rem]">
        <ul className="divide-y divide-line border-y border-line">
          {lines.map(({ product, quantity }) => (
            <li key={product.slug} className="grid grid-cols-[5.5rem_1fr] gap-4 py-4 sm:grid-cols-[7rem_1fr]">
              <ProductImage src={product.images[0]} alt="" sizes="7rem" className="rounded-md" />
              <div>
                <div className="flex justify-between gap-3">
                  <Link to={`/san-pham/${product.slug}`} className="leading-snug hover:text-forest">
                    {product.name}
                  </Link>
                  <button type="button" onClick={() => cartActions.remove(product.slug)} aria-label={`Bỏ ${product.name}`} className="-mr-2 -mt-2 grid size-11 shrink-0 place-items-center text-muted hover:text-danger">
                    <TrashIcon className="size-5" />
                  </button>
                </div>
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                  <QuantityInput value={quantity} onChange={(value) => cartActions.set(product.slug, value)} label={`Số lượng ${product.name}`} />
                  <strong className="tabular-nums">{formatPrice(product.price * quantity)}</strong>
                </div>
              </div>
            </li>
          ))}
        </ul>
        <div className="rounded-md bg-mist p-5 lg:sticky lg:top-24">
          <p className="flex items-baseline justify-between">
            Tạm tính <strong className="text-2xl tabular-nums">{formatPrice(total)}</strong>
          </p>
          <p className="mt-1 text-muted">Chưa gồm phí giao hàng.</p>
          {lines.length > 0 && unavailable.length === 0 && (
            <Link to="/dat-hang" className={`mt-4 w-full ${button.accent}`}>
              Đặt hàng
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
