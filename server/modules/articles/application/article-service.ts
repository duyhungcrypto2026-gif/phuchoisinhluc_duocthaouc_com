import type { Article, ArticleSummary } from "../../../../shared/contracts";
import { plainText } from "../../../../shared/rich-text";
import { AppError } from "../../../kernel/errors";
import type { ArticleRepository } from "./ports";

const WORDS_PER_MINUTE = 200;
const readingMinutes = (body: string) => Math.max(1, Math.round(plainText(body).split(/\s+/).length / WORDS_PER_MINUTE));

/** Phần khách đọc: bài có sẵn trong mã, cộng với bài đã đăng từ trang quản trị. */
export class ArticleService {
  constructor(private readonly repository: ArticleRepository) {}

  async listArticles(): Promise<ArticleSummary[]> {
    return (await this.published()).map(({ slug, topic, title, summary, image, minutes }) => ({ slug, topic, title, summary, image, minutes }));
  }

  async getArticle(slug: string): Promise<Article> {
    const found = (await this.published()).find((article) => article.slug === slug);
    if (!found) throw new AppError("not_found", "Không tìm thấy bài viết này.");
    return found;
  }

  /** Mọi chỗ có thể nhắc tới một ảnh đã tải lên. */
  async imageReferences(): Promise<string[]> {
    return (await this.repository.saved()).map((article) => `${article.image ?? ""}\n${article.body}`);
  }

  findReplacement(legacySlug: string): string | null {
    return this.repository.builtIn().find((article) => article.legacySlugs.includes(legacySlug))?.slug ?? null;
  }

  private async published(): Promise<Article[]> {
    const builtIn = this.repository.builtIn();
    const saved = new Map((await this.repository.saved()).map((article) => [article.slug, article]));
    const originals = builtIn.map(({ legacySlugs: _, ...article }) => {
      const edited = saved.get(article.slug);
      saved.delete(article.slug);
      return edited ?? { ...article, aiWritten: false, status: "published" };
    });
    return [...saved.values(), ...originals]
      .filter((article) => article.status === "published")
      .map(({ slug, topic, title, summary, image, imageCredit, updatedAt, body, sources, aiWritten }) => ({ slug, topic, title, summary, image, imageCredit, updatedAt, body, sources, aiWritten, minutes: readingMinutes(body) }));
  }
}
