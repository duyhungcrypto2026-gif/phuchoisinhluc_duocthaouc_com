import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Link, useParams } from "react-router";
import type { Product } from "../../../shared/contracts";
import { site } from "../../../shared/site";
import { button } from "../../shared/ui/button";
import { ProductImage } from "../../shared/ui/ProductImage";
import { LoadError, Loading } from "../../shared/ui/Status";
import { usePageTitle } from "../../shared/usePageTitle";
import { cartActions } from "../cart/cart-store";
import { QuantityInput } from "../cart/QuantityInput";
import { Price } from "./Price";
import { categoriesQuery, productQuery } from "./queries";

export function ProductPage() {
  const slug = useParams().slug!;
  const query = useQuery(productQuery(slug));
  usePageTitle(query.data?.name ?? "Sản phẩm");
  if (query.isPending) return <Loading />;
  if (query.isError) return <LoadError error={query.error} onRetry={query.refetch} />;
  return <ProductDetail key={slug} product={query.data} />;
}

function ProductDetail({ product }: { product: Product }) {
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const { data: categories = [] } = useQuery(categoriesQuery);
  const category = categories.find((item) => item.slug === product.categorySlug);

  return (
    <article className="container-page pt-4 md:pt-10">
      <div className="grid gap-6 md:grid-cols-2 md:gap-12">
        <Gallery product={product} />
        <div>
          {category && (
            <Link to={`/san-pham?danh-muc=${category.slug}`} className="inline-flex min-h-11 items-center text-forest underline underline-offset-4">
              {category.name}
            </Link>
          )}
          <h1 className="text-3xl leading-tight md:text-4xl">{product.name}</h1>
          <Price product={product} className="mt-3 text-2xl" />
          {product.summary && <p className="mt-4 whitespace-pre-line text-lg leading-relaxed">{product.summary}</p>}
          <div className="mt-6 flex gap-3">
            <QuantityInput value={quantity} onChange={setQuantity} label="Số lượng" />
            <button
              type="button"
              className={`flex-1 ${button.accent}`}
              onClick={() => {
                cartActions.add(product.slug, quantity);
                setAdded(true);
              }}
            >
              Thêm vào giỏ
            </button>
          </div>
          <div role="status">
            {added && (
              <p className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-md bg-mist px-4 py-1">
                Đã thêm vào giỏ.
                <Link to="/gio-hang" className="flex min-h-11 items-center font-bold text-forest underline underline-offset-4">
                  Xem giỏ hàng
                </Link>
              </p>
            )}
          </div>
          <p className="mt-6 border-t border-line pt-4 text-muted">
            Cần tư vấn, hãy{" "}
            <a href={site.zalo} className="font-bold text-forest underline underline-offset-4">
              nhắn Zalo
            </a>{" "}
            hoặc gọi{" "}
            <a href={site.phone.href} className="font-bold text-forest underline underline-offset-4">
              {site.phone.label}
            </a>
            .
          </p>
          <p className="mt-2 text-muted">{site.healthNotice}</p>
        </div>
      </div>
      {product.description && (
        <section className="mt-12 max-w-[42rem]">
          <h2 className="text-2xl">Thông tin sản phẩm</h2>
          <Description text={product.description} />
        </section>
      )}
    </article>
  );
}

function Gallery({ product }: { product: Product }) {
  const [index, setIndex] = useState(0);
  return (
    <div>
      <ProductImage key={index} src={product.images[index]} alt={product.name} sizes="(min-width: 768px) 32rem, 100vw" className="rounded-md bg-mist" eager />
      {product.images.length > 1 && (
        <ul className="mt-3 grid grid-cols-5 gap-2">
          {product.images.map((image, position) => (
            <li key={image}>
              <button type="button" aria-label={`Xem ảnh ${position + 1}`} aria-pressed={position === index} onClick={() => setIndex(position)} className={`block overflow-hidden rounded-md border-2 ${position === index ? "border-forest" : "border-transparent"}`}>
                <ProductImage src={image} alt="" sizes="6rem" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Description({ text }: { text: string }) {
  return (
    <div className="mt-4 space-y-4 text-lg leading-relaxed">
      {text.split(/\n{2,}/).map((block, index) => {
        const lines = block.split("\n");
        if (lines.every((line) => line.startsWith("- ")))
          return (
            <ul key={index} className="list-disc space-y-1 pl-5">
              {lines.map((line, position) => (
                <li key={position}>{line.slice(2)}</li>
              ))}
            </ul>
          );
        return (
          <p key={index} className="whitespace-pre-line">
            {block}
          </p>
        );
      })}
    </div>
  );
}
