import { Link } from "react-router";
import type { ArticleSummary } from "../../../shared/contracts";

export function ArticleCard({ article }: { article: ArticleSummary }) {
  return (
    <Link to={`/bai-viet/${article.slug}`} className="group block">
      {article.image && <img src={article.image} alt="" width={800} height={450} loading="lazy" decoding="async" className="mb-3 aspect-video w-full rounded-md bg-mist object-cover" />}
      <h3 className="text-xl leading-snug group-hover:text-forest">{article.title}</h3>
      <p className="mt-1 text-muted">{article.summary}</p>
    </Link>
  );
}
