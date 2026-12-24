import { useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router";
import type { PublicProductSummary } from "../../../shared/contracts";
import { SHOP_ENABLED } from "../../../shared/site";
import { ProductImage } from "../../shared/ui/ProductImage";
import { cartActions } from "../cart/cart-store";
import { Price } from "./Price";
import { productQuery } from "./queries";

export function ProductCard({ product }: { product: PublicProductSummary }) {
  const queryClient = useQueryClient();
  const prefetch = () => void queryClient.prefetchQuery(productQuery(product.slug));
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-lg border border-line bg-white transition-colors hover:border-forest">
      <Link to={`/san-pham/${product.slug}`} onPointerEnter={prefetch} onFocus={prefetch} className="group block flex-1">
        <ProductImage src={product.images[0]} alt="" sizes="(min-width: 1024px) 17rem, (min-width: 640px) 33vw, 50vw" className="bg-mist" />
        <div className="p-3 sm:p-4">
          <h3 className="line-clamp-3 font-sans text-base leading-snug group-hover:text-forest">{product.name}</h3>
          <Price product={product} className="mt-1" />
        </div>
      </Link>
      {SHOP_ENABLED && (
        <button type="button" onClick={() => cartActions.add({ [product.slug]: 1 })} aria-label={`Thêm ${product.name} vào giỏ`} className="mx-3 mb-3 min-h-11 rounded-md border border-forest px-3 font-bold text-forest transition-colors hover:bg-mist">
          Thêm vào giỏ
        </button>
      )}
    </div>
  );
}

export function ProductGrid({ products }: { products: PublicProductSummary[] }) {
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
      {products.map((product) => (
        <li key={product.slug}>
          <ProductCard product={product} />
        </li>
      ))}
    </ul>
  );
}
