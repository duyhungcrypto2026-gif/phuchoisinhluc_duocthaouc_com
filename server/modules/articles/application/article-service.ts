import type { Article, ArticleSummary } from "../../../../shared/contracts";
import { AppError } from "../../../kernel/errors";
import type { ArticleRepository } from "./ports";

export class ArticleService {
  constructor(private readonly repository: ArticleRepository) {}

  async listArticles(): Promise<ArticleSummary[]> {
    return (await this.repository.list()).map(({ slug, topic, title, summary, image }) => ({ slug, topic, title, summary, image }));
  }

  async getArticle(slug: string): Promise<Article> {
    const found = (await this.repository.list()).find((article) => article.slug === slug);
    if (!found) throw new AppError("not_found", "Không tìm thấy bài viết này.");
    const { legacySlugs: _, ...article } = found;
    return article;
  }

  async findReplacement(legacySlug: string): Promise<string | null> {
    return (await this.repository.list()).find((article) => article.legacySlugs.includes(legacySlug))?.slug ?? null;
  }
}
