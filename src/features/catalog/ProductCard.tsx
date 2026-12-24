import { Link } from "react-router";
import type { Product } from "../../../shared/contracts";
import { ProductImage } from "../../shared/ui/ProductImage";
import { Price } from "./Price";

export function ProductCard({ product }: { product: Product }) {
  return (
    <Link to={`/san-pham/${product.slug}`} className="group block">
      <ProductImage src={product.images[0]} alt="" sizes="(min-width: 1024px) 17rem, (min-width: 640px) 33vw, 50vw" className="rounded-md bg-mist" />
      <h3 className="mt-3 line-clamp-3 font-sans text-base leading-snug group-hover:text-forest">{product.name}</h3>
      <Price product={product} className="mt-1" />
    </Link>
  );
}

export function ProductGrid({ products }: { products: Product[] }) {
  return (
    <ul className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
      {products.map((product) => (
        <li key={product.slug}>
          <ProductCard product={product} />
        </li>
      ))}
    </ul>
  );
}
