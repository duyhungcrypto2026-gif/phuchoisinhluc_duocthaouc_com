import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router";
import type { PublicProductSummary } from "../../../shared/contracts";
import { site } from "../../../shared/site";
import { api } from "../../shared/api";
import { ProductImage } from "../../shared/ui/ProductImage";
import { ContactButton } from "../stores/ContactButton";
import { articleProductsQuery } from "./queries";

const LABEL = "Sản phẩm giới thiệu";

export function useSuggestedProducts(slug: string) {
  const { items = [], position = null } = useQuery(articleProductsQuery(slug)).data ?? {};
  return {
    inline: position !== null && items[0] ? { at: position, node: <InlineProduct article={slug} product={items[0]} /> } : undefined,
    /** Một sản phẩm đã có thẻ trong bài thì không nhắc lại ở cuối. */
    closing: position !== null && items.length === 1 ? [] : items,
  };
}

function InlineProduct({ article, product }: { article: string; product: PublicProductSummary }) {
  return (
    <aside aria-label={LABEL} className="my-6 rounded-lg border border-line bg-cream p-4">
      <p className="mb-2 text-sm text-muted">{LABEL}</p>
      <Product article={article} product={product} />
    </aside>
  );
}

export function ClosingProducts({ article, products }: { article: string; products: PublicProductSummary[] }) {
  if (!products.length) return null;
  return (
    <section aria-labelledby="san-pham-goi-y" className="mt-10 rounded-lg border border-line bg-cream p-4 sm:p-6">
      <p className="text-sm text-muted">{LABEL}</p>
      <h2 id="san-pham-goi-y" className="text-2xl">
        Nguyên liệu trong bài
      </h2>
      <ul className="mt-4 divide-y divide-line">
        {products.map((product) => (
          <li key={product.slug} className="py-4 first:pt-0">
            <Product article={article} product={product} />
          </li>
        ))}
      </ul>
      <p className="border-t border-line pt-4 text-sm text-muted">{site.healthNotice}</p>
    </section>
  );
}

function Product({ article, product }: { article: string; product: PublicProductSummary }) {
  const page = `/san-pham/${product.slug}`;
  return (
    <div className="grid grid-cols-[5.5rem_1fr] items-center gap-x-4 gap-y-3 text-base leading-snug sm:grid-cols-[6rem_1fr_auto]">
      <Link to={page} tabIndex={-1} aria-hidden>
        <ProductImage src={product.images[0]} alt="" sizes="6rem" className="rounded-md bg-white" />
      </Link>
      <div className="min-w-0">
        <Link to={page} className="inline-block py-1 font-bold hover:text-forest hover:underline">
          {product.name}
        </Link>
        <p className="line-clamp-3 text-muted">{product.summary.split("\n")[0]}</p>
      </div>
      <ContactButton label="Xem nơi bán" className="col-span-2 w-full sm:col-span-1 sm:w-auto" onOpen={() => api.countContactClick(article, product.slug)} />
    </div>
  );
}
