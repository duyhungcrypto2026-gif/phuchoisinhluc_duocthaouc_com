import { useQuery } from "@tanstack/react-query";
import { ArrowRight, CirclePlay, type LucideIcon } from "lucide-react";
import { Link } from "react-router";
import { ARTICLE_TOPICS } from "../../../shared/constants";
import type { ArticleSummary, ArticleTopic } from "../../../shared/contracts";
import { HOME_PRODUCTS, queryKeys } from "../../../shared/queries";
import { home, SHOP_ENABLED, site } from "../../../shared/site";
import { videos } from "../../../shared/videos";
import { api } from "../../shared/api";
import { Assurances } from "../../shared/ui/Assurances";
import { button } from "../../shared/ui/button";
import { ProductImage } from "../../shared/ui/ProductImage";
import { SectionHeading } from "../../shared/ui/SectionHeading";
import { LoadError } from "../../shared/ui/Status";
import { usePageTitle } from "../../shared/usePageTitle";
import { ArticleGrid } from "../articles/ArticleCard";
import { TOPIC_ICONS } from "../articles/ArticleCover";
import { articlesQuery } from "../articles/queries";
import { ProductCard } from "../catalog/ProductCard";
import { categoriesQuery } from "../catalog/queries";
import { VideoGrid } from "../videos/VideoCard";

export function HomePage() {
  usePageTitle();
  return (
    <>
      <Hero />
      {SHOP_ENABLED && (
        <div className="border-b border-line">
          <Assurances className="container-page grid gap-x-6 gap-y-2 py-5 sm:grid-cols-3" />
        </div>
      )}
      <Topics />
      <Articles />
      <section className="mt-14 bg-cream py-12 md:mt-20 md:py-16">
        <div className="container-page">
          <SectionHeading title="Video nấu ăn" to="/video" />
          <VideoGrid videos={videos} />
        </div>
      </section>
      <Products />
      <Categories />
    </>
  );
}

function Hero() {
  const { hero } = home;
  return (
    <section className="bg-cream">
      <div className="mx-auto grid max-w-6xl md:grid-cols-[1fr_1.150fr] md:items-stretch">
        <img src={hero.image} alt={hero.imageAlt} width={800} height={450} fetchPriority="high" className="aspect-video h-full w-full object-cover md:order-2 md:aspect-[5/4] lg:aspect-[4/3]" />
        <div className="self-center px-4 py-8 sm:px-6 md:py-12 md:pr-12">
          <h1 className="text-[2.250rem] leading-[1.15] lg:text-5xl lg:leading-[1.15]">{hero.title}</h1>
          <p className="mt-4 max-w-md text-lg leading-relaxed">{site.description}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/bai-viet" className={button.primary}>
              Đọc bài viết
            </Link>
            <Link to="/san-pham" className={button.outline}>
              Xem sản phẩm
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

const TOPIC_TEXTS: Record<ArticleTopic, string> = {
  "an-uong": "Bữa ăn cân bằng, đủ chất, ít muối",
  "nguyen-lieu": "Chọn, cất giữ và dùng đúng cách",
  "vao-bep": "Công thức nấu tại nhà",
  "an-toan": "Đọc nhãn, bảo quản, phòng ngộ độc",
  "loi-song": "Đi bộ, ngủ ngon, thở chậm",
  "gia-dinh": "Cho bé, người mang thai, người cao tuổi",
  "suc-khoe": "Dấu hiệu cần khám và cách chăm sóc",
};
const topicKeys = Object.keys(TOPIC_TEXTS) as ArticleTopic[];
const TOPICS: { icon: LucideIcon; name: string; text: string; to: string }[] = [
  ...topicKeys.map((key) => ({ icon: TOPIC_ICONS[key], name: ARTICLE_TOPICS[key], text: TOPIC_TEXTS[key], to: `/bai-viet?chu-de=${key}` })),
  { icon: CirclePlay, name: "Video nấu ăn", text: "Món thực dưỡng nấu tại nhà", to: "/video" },
];

/** Bài mới nhất của từng chủ đề, để trang chủ cho thấy nội dung đa dạng. */
const firstOfEachTopic = (articles: ArticleSummary[]) => topicKeys.flatMap((key) => articles.find((article) => article.topic === key) ?? []);

function Topics() {
  return (
    <section aria-label="Chủ đề" className="border-y border-line">
      <ul className="container-page grid grid-cols-2 gap-3 py-6 lg:grid-cols-4">
        {TOPICS.map(({ icon: Icon, name, text, to }) => (
          <li key={to}>
            <Link to={to} className="group flex h-full flex-col gap-2 rounded-lg border border-line bg-white p-4 transition-colors hover:border-forest sm:flex-row sm:gap-3">
              <span className="grid size-11 shrink-0 place-items-center rounded-md bg-mist text-forest">
                <Icon className="size-6" strokeWidth={1.75} aria-hidden />
              </span>
              <span>
                <span className="block font-bold leading-snug group-hover:text-forest">{name}</span>
                <span className="mt-0.5 block text-muted">{text}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Articles() {
  const query = useQuery(articlesQuery);
  if (query.isError) return <LoadError error={query.error} onRetry={query.refetch} />;
  if (!query.data?.length) return null;
  return (
    <section className="container-page mt-10 md:mt-14">
      <SectionHeading title="Bài viết" to="/bai-viet" label={`Xem ${query.data.length} bài`} />
      <ArticleGrid articles={firstOfEachTopic(query.data).slice(0, 6)} className="max-sm:[&>li:nth-child(n+4)]:hidden" />
    </section>
  );
}

function Products() {
  const query = useQuery({ queryKey: queryKeys.homeProducts, queryFn: () => api.products({ pageSize: HOME_PRODUCTS }) });
  if (!query.data?.items.length) return null;
  return (
    <section className="container-page mt-12 md:mt-16">
      <SectionHeading title="Sản phẩm" to="/san-pham" label={`Xem ${query.data.total} sản phẩm`} />
      <ul className="no-scrollbar -mx-4 flex snap-x scroll-px-4 gap-3 overflow-x-auto px-4 sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-5 sm:overflow-visible sm:px-0 lg:grid-cols-4">
        {query.data.items.map((product) => (
          <li key={product.slug} className="w-[44vw] shrink-0 snap-start sm:w-auto">
            <ProductCard product={product} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function Categories() {
  const { data = [] } = useQuery(categoriesQuery);
  if (!data.length) return null;
  return (
    <section className="container-page mt-12 md:mt-16">
      <SectionHeading title="Nhóm sản phẩm" />
      <ul className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
        {data.map((category) => (
          <li key={category.slug}>
            <Link to={`/san-pham?danh-muc=${category.slug}`} className="group relative block aspect-[4/3] overflow-hidden rounded-lg bg-ink lg:aspect-[16/9]">
              <ProductImage src={category.image} alt="" sizes="(min-width: 1024px) 22rem, 50vw" className="h-full opacity-85 transition-opacity group-hover:opacity-70" />
              <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 bg-linear-to-t from-ink via-ink/75 to-transparent px-4 pb-3 pt-14 text-white">
                <span>
                  <span className="block font-heading text-lg leading-snug sm:text-xl">{category.name}</span>
                  <span className="text-white/85">{category.productCount} sản phẩm</span>
                </span>
                <ArrowRight className="mb-1 size-5 shrink-0" aria-hidden />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
