import { useQuery } from "@tanstack/react-query";
import { Info, List } from "lucide-react";
import { useParams } from "react-router";
import { ARTICLE_TOPICS } from "../../../shared/constants";
import type { ArticleSummary } from "../../../shared/contracts";
import { site } from "../../../shared/site";
import { ImageCredit } from "../../shared/ui/ImageCredit";
import { Breadcrumbs } from "../../shared/ui/PageHeader";
import { headingId, headingsOf, RichText } from "../../shared/ui/RichText";
import { SectionHeading } from "../../shared/ui/SectionHeading";
import { LoadError, Loading } from "../../shared/ui/Status";
import { usePageTitle } from "../../shared/usePageTitle";
import { ArticleGrid, ReadingTime } from "./ArticleCard";
import { ArticleCover } from "./ArticleCover";
import { articleQuery, articlesQuery } from "./queries";
import { ClosingProducts, useSuggestedProducts } from "./SuggestedProducts";

const formatDate = (date: string) => date.split("-").reverse().join("/");

export function ArticlePage() {
  const slug = useParams().slug!;
  const query = useQuery(articleQuery(slug));
  const products = useSuggestedProducts(slug);
  usePageTitle(query.data?.title ?? "Bài viết");
  if (query.isPending) return <Loading />;
  if (query.isError) return <LoadError error={query.error} onRetry={query.refetch} />;
  const article = query.data;
  const topic = ARTICLE_TOPICS[article.topic];
  const headings = headingsOf(article.body);
  return (
    <>
      <article className="container-page max-w-[48rem] pt-2">
        <Breadcrumbs
          items={[
            { label: "Bài viết", to: "/bai-viet" },
            { label: topic, to: `/bai-viet?chu-de=${article.topic}` },
          ]}
        />
        <h1 className="mt-3 text-3xl leading-tight md:text-[2.500rem] md:leading-tight">{article.title}</h1>
        <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-line pb-4 text-sm text-muted">
          <span>Cập nhật {formatDate(article.updatedAt)}</span>
          <ReadingTime minutes={article.minutes} />
          <span>{article.sources.length} nguồn tham khảo</span>
        </p>
        {article.image && (
          <figure className="mt-6">
            <ArticleCover article={article} sizes="(min-width: 768px) 45rem, 100vw" eager className="rounded-lg" />
            <ImageCredit src={article.image} credit={article.imageCredit} />
          </figure>
        )}
        <p className="mt-6 text-xl leading-relaxed">{article.summary}</p>
        {headings.length > 2 && (
          <nav aria-labelledby="muc-luc" className="mt-6 rounded-lg border border-line bg-cream px-5 py-4">
            <p id="muc-luc" className="flex items-center gap-2 font-bold">
              <List className="size-5 text-forest" aria-hidden />
              Trong bài này
            </p>
            <ol className="mt-1 sm:columns-2 sm:gap-8">
              {headings.map((heading) => (
                <li key={heading} className="break-inside-avoid">
                  <a href={`#${headingId(heading)}`} className="flex min-h-11 items-center leading-snug hover:text-forest hover:underline">
                    {heading}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        )}
        <RichText text={article.body} insert={products.inline} />
        <ClosingProducts article={slug} products={products.closing} />
        <p className="mt-8 flex gap-3 rounded-lg bg-mist px-5 py-4">
          <Info className="mt-0.5 size-5 shrink-0 text-forest" aria-hidden />
          <span>
            {site.articleNotice}
            {article.aiWritten && " Bài được viết với sự hỗ trợ của AI, dựa trên các nguồn dưới đây."}
          </span>
        </p>
        <section className="mt-8 border-t border-line pt-6">
          <h2 className="text-xl">Nguồn tham khảo</h2>
          <ul className="mt-2">
            {article.sources.map((source) => (
              <li key={source.url}>
                <a href={source.url} className="inline-flex min-h-11 items-center text-forest underline underline-offset-4">
                  {source.name}
                </a>
              </li>
            ))}
          </ul>
        </section>
      </article>
      <RelatedArticles article={article} />
    </>
  );
}

function RelatedArticles({ article }: { article: ArticleSummary }) {
  const { data = [] } = useQuery(articlesQuery);
  const others = data.filter((item) => item.topic === article.topic);
  const position = others.findIndex((item) => item.slug === article.slug);
  const related = [...others.slice(position + 1), ...others.slice(0, position)].slice(0, 3);
  if (!related.length) return null;
  return (
    <section className="container-page mt-14">
      <SectionHeading title="Bài cùng chủ đề" to={`/bai-viet?chu-de=${article.topic}`} />
      <ArticleGrid articles={related} />
    </section>
  );
}
