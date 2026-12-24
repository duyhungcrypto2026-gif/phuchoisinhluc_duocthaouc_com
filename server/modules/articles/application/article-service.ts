import type { Article, ArticleSummary } from "../../../../shared/contracts";
import { AppError } from "../../../kernel/errors";
import type { ArticleRepository } from "./ports";

const WORDS_PER_MINUTE = 200;
const readingMinutes = (body: string) => Math.max(1, Math.round(body.trim().split(/\s+/).length / WORDS_PER_MINUTE));

export class ArticleService {
  constructor(private readonly repository: ArticleRepository) {}

  async listArticles(): Promise<ArticleSummary[]> {
    return (await this.repository.list()).map(({ slug, topic, title, summary, image, body }) => ({ slug, topic, title, summary, image, minutes: readingMinutes(body) }));
  }

  async getArticle(slug: string): Promise<Article> {
    const found = (await this.repository.list()).find((article) => article.slug === slug);
    if (!found) throw new AppError("not_found", "Không tìm thấy bài viết này.");
    const { legacySlugs: _, ...article } = found;
    return { ...article, minutes: readingMinutes(article.body) };
  }

  async findReplacement(legacySlug: string): Promise<string | null> {
    return (await this.repository.list()).find((article) => article.legacySlugs.includes(legacySlug))?.slug ?? null;
  }
}
