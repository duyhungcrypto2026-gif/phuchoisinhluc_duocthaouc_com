import { Clock } from "lucide-react";
import { Link } from "react-router";
import { ARTICLE_TOPICS } from "../../../shared/constants";
import type { ArticleSummary } from "../../../shared/contracts";
import { ArticleCover } from "./ArticleCover";

export function ArticleCard({ article }: { article: ArticleSummary }) {
  return (
    <Link to={`/bai-viet/${article.slug}`} className="group flex h-full flex-col overflow-hidden rounded-lg border border-line bg-white transition-colors hover:border-forest">
      <ArticleCover article={article} />
      <div className="flex flex-1 flex-col p-4">
        <p className="text-sm font-bold text-forest">{ARTICLE_TOPICS[article.topic]}</p>
        <h3 className="mt-1 text-xl leading-snug group-hover:text-forest">{article.title}</h3>
        <p className="mb-3 mt-1.5 line-clamp-3 text-muted">{article.summary}</p>
        <ReadingTime minutes={article.minutes} className="mt-auto" />
      </div>
    </Link>
  );
}

export function ReadingTime({ minutes, className = "" }: { minutes: number; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 text-sm text-muted ${className}`}>
      <Clock className="size-4" aria-hidden />
      {minutes} phút đọc
    </span>
  );
}

export function ArticleGrid({ articles, className = "" }: { articles: ArticleSummary[]; className?: string }) {
  return (
    <ul className={`grid gap-5 sm:grid-cols-2 lg:grid-cols-3 ${className}`}>
      {articles.map((article) => (
        <li key={article.slug}>
          <ArticleCard article={article} />
        </li>
      ))}
    </ul>
  );
}
