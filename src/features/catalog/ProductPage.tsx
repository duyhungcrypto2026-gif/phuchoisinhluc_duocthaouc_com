import { useQuery } from "@tanstack/react-query";
import { useEffect, useRef, useState, type RefObject } from "react";
import { useNavigate, useParams } from "react-router";
import type { PublicProduct } from "../../../shared/contracts";
import { PRODUCT_IMAGE_SIZES } from "../../../shared/images";
import { SHOP_ENABLED, site } from "../../../shared/site";
import { Assurances } from "../../shared/ui/Assurances";
import { button } from "../../shared/ui/button";
import { Breadcrumbs } from "../../shared/ui/PageHeader";
import { ProductImage } from "../../shared/ui/ProductImage";
import { RichText } from "../../shared/ui/RichText";
import { SectionHeading } from "../../shared/ui/SectionHeading";
import { LoadError, Loading } from "../../shared/ui/Status";
import { usePageTitle } from "../../shared/usePageTitle";
import { cartActions } from "../cart/cart-store";
import { QuantityInput } from "../cart/QuantityInput";
import { ContactButton } from "../stores/ContactButton";
import { Price } from "./Price";
import { ProductGrid } from "./ProductCard";
import { categoriesQuery, productQuery, relatedQuery } from "./queries";

export function ProductPage() {
  const slug = useParams().slug!;
  const query = useQuery(productQuery(slug));
  usePageTitle(query.data?.name ?? "Sản phẩm");
  if (query.isPending) return <Loading />;
  if (query.isError) return <LoadError error={query.error} onRetry={query.refetch} />;
  return <ProductDetail key={slug} product={query.data} />;
}

function ProductDetail({ product }: { product: PublicProduct }) {
  const buttons = useRef<HTMLDivElement>(null);
  const buttonsVisible = useOnScreen(buttons);
  const { data: categories = [] } = useQuery(categoriesQuery);
  const category = categories.find((item) => item.slug === product.categorySlug);

  return (
    <article className="container-page pt-2">
      <Breadcrumbs items={[{ label: "Sản phẩm", to: "/san-pham" }, ...(category ? [{ label: category.name, to: `/san-pham?danh-muc=${category.slug}` }] : [])]} />
      <div className="mt-3 grid gap-6 md:grid-cols-2 md:gap-12">
        <Gallery product={product} />
        <div>
          <h1 className="text-3xl leading-tight md:text-4xl">{product.name}</h1>
          <Price product={product} className="mt-3 text-2xl" />
          {product.summary && <p className="mt-4 whitespace-pre-line text-lg leading-relaxed">{product.summary}</p>}
          <div ref={buttons} className="mt-6">
            {SHOP_ENABLED ? <BuyButtons slug={product.slug} /> : <ContactButton className="w-full sm:w-auto sm:px-10" />}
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
          <RichText text={product.description} />
        </section>
      )}
      <Related slug={product.slug} />
      {!buttonsVisible && (
        <div className="fixed inset-x-0 bottom-[calc(var(--spacing-tabbar)+env(safe-area-inset-bottom))] z-10 flex items-center justify-between gap-4 border-t border-line bg-white px-4 py-2 md:hidden">
          <Price product={product} className="text-lg" />
          {SHOP_ENABLED ? <BuyNow slug={product.slug} quantity={1} /> : <ContactButton className="w-full" />}
        </div>
      )}
    </article>
  );
}

function BuyButtons({ slug }: { slug: string }) {
  const [quantity, setQuantity] = useState(1);
  return (
    <>
      <div className="flex flex-wrap gap-3">
        <QuantityInput value={quantity} onChange={setQuantity} label="Số lượng" />
        <button type="button" onClick={() => cartActions.add({ [slug]: quantity })} className={`flex-1 whitespace-nowrap ${button.outline}`}>
          Thêm vào giỏ
        </button>
        <BuyNow slug={slug} quantity={quantity} className="w-full" />
      </div>
      <Assurances className="mt-5 space-y-2" />
    </>
  );
}

function BuyNow({ slug, quantity, className = "" }: { slug: string; quantity: number; className?: string }) {
  const navigate = useNavigate();
  const buy = () => {
    cartActions.add({ [slug]: quantity });
    void navigate("/dat-hang");
  };
  return (
    <button type="button" onClick={buy} className={`${button.accent} ${className}`}>
      Mua ngay
    </button>
  );
}

function Related({ slug }: { slug: string }) {
  const { data = [] } = useQuery(relatedQuery(slug));
  if (!data.length) return null;
  return (
    <section className="mt-14">
      <SectionHeading title="Sản phẩm cùng nhóm" />
      <ProductGrid products={data} />
    </section>
  );
}

function useOnScreen(target: RefObject<HTMLElement | null>) {
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    if (!target.current) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry!.isIntersecting));
    observer.observe(target.current);
    return () => observer.disconnect();
  }, [target]);
  return visible;
}

function Gallery({ product }: { product: PublicProduct }) {
  const [index, setIndex] = useState(0);
  return (
    <div>
      <ProductImage key={index} src={product.images[index]} alt={product.name} sizes={PRODUCT_IMAGE_SIZES} className="rounded-lg border border-line bg-mist" eager />
      {product.images.length > 1 && (
        <ul className="mt-3 grid grid-cols-5 gap-2">
          {product.images.map((image, position) => (
            <li key={image}>
              <button type="button" aria-label={`Xem ảnh ${position + 1}`} aria-pressed={position === index} onClick={() => setIndex(position)} className={`block w-full overflow-hidden rounded-md border-2 ${position === index ? "border-forest" : "border-transparent"}`}>
                <ProductImage src={image} alt="" sizes="6rem" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
