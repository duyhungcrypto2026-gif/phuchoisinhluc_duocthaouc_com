import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Link } from "react-router";
import { home, site } from "../../../shared/site";
import { api } from "../../shared/api";
import { button } from "../../shared/ui/button";
import { ProductImage } from "../../shared/ui/ProductImage";
import { LoadError, Loading } from "../../shared/ui/Status";
import { usePageTitle } from "../../shared/usePageTitle";
import { ArticleCard } from "../articles/ArticleCard";
import { articlesQuery } from "../articles/queries";
import { ProductGrid } from "../catalog/ProductCard";
import { categoriesQuery } from "../catalog/queries";

export function HomePage() {
  usePageTitle();
  return (
    <>
      <Hero />
      <Categories />
      <Products />
      <Articles />
      <Videos />
    </>
  );
}

function Hero() {
  const { hero } = home;
  return (
    <section className="bg-mist">
      <div className="mx-auto grid max-w-6xl md:grid-cols-[1fr_1.2fr] md:items-center md:gap-10 md:px-6 md:py-12">
        <img src={hero.image} alt={hero.imageAlt} width={960} height={540} fetchPriority="high" className="aspect-video w-full object-cover md:order-2 md:rounded-md" />
        <div className="px-4 py-8 sm:px-6 md:p-0">
          <h1 className="text-[2.250rem] leading-[1.15] lg:text-5xl lg:leading-[1.15]">{hero.title}</h1>
          <p className="mt-4 max-w-md text-lg leading-relaxed">{site.description}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/san-pham" className={button.primary}>
              Xem sản phẩm
            </Link>
            <a href={site.zalo} className={button.outline}>
              Nhắn Zalo tư vấn
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

function Categories() {
  const query = useQuery(categoriesQuery);
  return (
    <section className="container-page mt-10 md:mt-16">
      <h2 className="text-2xl md:text-3xl">Danh mục sản phẩm</h2>
      {query.isPending && <Loading />}
      {query.isError && <LoadError error={query.error} onRetry={query.refetch} />}
      {query.isSuccess && (
        <ul className="mt-5 grid grid-cols-2 gap-x-4 gap-y-6 md:grid-cols-3 lg:grid-cols-6">
          {query.data.map((category) => (
            <li key={category.slug}>
              <Link to={`/san-pham?danh-muc=${category.slug}`} className="group block">
                <ProductImage src={category.image} alt="" sizes="(min-width: 1024px) 11rem, (min-width: 768px) 33vw, 50vw" className="rounded-md" />
                <span className="mt-2 block font-bold leading-snug group-hover:text-forest">{category.name}</span>
                <span className="text-muted">{category.productCount} sản phẩm</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function Products() {
  const query = useQuery({ queryKey: ["products", "home"], queryFn: () => api.products({ pageSize: 8 }) });
  if (!query.data?.items.length) return null;
  return (
    <section className="container-page mt-12 md:mt-20">
      <div className="mb-5 flex items-center justify-between gap-4">
        <h2 className="text-2xl md:text-3xl">Sản phẩm</h2>
        <Link to="/san-pham" className="flex min-h-11 shrink-0 items-center font-bold text-forest underline underline-offset-4">
          Xem tất cả
        </Link>
      </div>
      <ProductGrid products={query.data.items} />
    </section>
  );
}

function Articles() {
  const query = useQuery(articlesQuery);
  if (!query.data?.length) return null;
  return (
    <section className="container-page mt-12 md:mt-20">
      <div className="mb-5 flex items-center justify-between gap-4">
        <h2 className="text-2xl md:text-3xl">Bài viết</h2>
        <Link to="/bai-viet" className="flex min-h-11 shrink-0 items-center font-bold text-forest underline underline-offset-4">
          Xem tất cả
        </Link>
      </div>
      <ul className="grid gap-8 md:grid-cols-3">
        {query.data.slice(0, 3).map((article) => (
          <li key={article.slug}>
            <ArticleCard article={article} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function Videos() {
  return (
    <section className="container-page mt-12 md:mt-20">
      <h2 className="text-2xl md:text-3xl">Video</h2>
      <ul className="mt-5 grid gap-6 md:grid-cols-2">
        {home.videos.map((video) => (
          <li key={video.id}>
            <Video {...video} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function Video({ id, title }: { id: string; title: string }) {
  const [playing, setPlaying] = useState(false);
  if (playing) return <iframe src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1`} title={title} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen className="aspect-video w-full rounded-md" />;
  return (
    <button type="button" onClick={() => setPlaying(true)} className="flex w-full items-center gap-4 rounded-md bg-forest p-5 text-left text-white hover:bg-ink">
      <svg viewBox="0 0 24 24" className="size-12 shrink-0 rounded-full bg-accent p-3 text-ink" fill="currentColor" aria-hidden="true">
        <path d="M7 4v16l13-8z" />
      </svg>
      <span>
        <span className="sr-only">Phát video: </span>
        <span className="font-heading text-xl leading-snug">{title}</span>
      </span>
    </button>
  );
}
