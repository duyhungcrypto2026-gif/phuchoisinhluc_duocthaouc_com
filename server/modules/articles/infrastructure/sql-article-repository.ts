import type { ArticleImageUpload, ArticleStatus, ArticleTopic } from "../../../../shared/contracts";
import type { Database } from "../../../kernel/database";
import type { ArticleRepository, SavedArticle } from "../application/ports";
import { articles } from "./content";

type Row = { slug: string; topic: ArticleTopic; title: string; summary: string; body: string; sources: string; image: string | null; status: ArticleStatus; ai_written: number; notes: string; created_at: string; updated_at: string };

const COLUMNS = "slug, topic, title, summary, body, sources, image, status, ai_written, notes, created_at, updated_at";
const toArticle = ({ sources, image, ai_written, notes, created_at, updated_at, ...row }: Row): SavedArticle => ({
  ...row,
  sources: JSON.parse(sources) as SavedArticle["sources"],
  image: image ?? undefined,
  aiWritten: ai_written === 1,
  notes: JSON.parse(notes) as string[],
  createdAt: created_at,
  updatedAt: updated_at,
});

export class SqlArticleRepository implements ArticleRepository {
  constructor(private readonly db: Database) {}

  builtIn() {
    return articles;
  }

  async saved() {
    return (await this.db.all<Row>(`SELECT ${COLUMNS} FROM articles ORDER BY created_at DESC, slug`)).map(toArticle);
  }

  async findSaved(slug: string) {
    const [row] = await this.db.all<Row>(`SELECT ${COLUMNS} FROM articles WHERE slug = ?`, [slug]);
    return row ? toArticle(row) : null;
  }

  async save(article: SavedArticle) {
    await this.db.batch([
      {
        sql: `INSERT OR REPLACE INTO articles (${COLUMNS}) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        params: [article.slug, article.topic, article.title, article.summary, article.body, JSON.stringify(article.sources), article.image ?? null, article.status, Number(article.aiWritten), JSON.stringify(article.notes), article.createdAt, article.updatedAt],
      },
    ]);
  }

  async remove(slug: string) {
    await this.db.batch([{ sql: "DELETE FROM articles WHERE slug = ?", params: [slug] }]);
  }

  /** Nhân lúc thêm ảnh, dọn các ảnh cũ hơn một ngày mà không bài nào dùng. */
  async addImage(id: string, { type, data }: ArticleImageUpload) {
    const now = new Date();
    const yesterday = new Date(now.getTime() - 86_400_000).toISOString();
    await this.db.batch([
      { sql: "DELETE FROM article_images WHERE created_at < ? AND NOT EXISTS (SELECT 1 FROM articles WHERE articles.image = '/api/articles/images/' || article_images.id)", params: [yesterday] },
      { sql: "INSERT INTO article_images (id, type, data, created_at) VALUES (?, ?, ?, ?)", params: [id, type, data, now.toISOString()] },
    ]);
  }

  async findImage(id: string) {
    const [row] = await this.db.all<ArticleImageUpload>("SELECT type, data FROM article_images WHERE id = ?", [id]);
    return row ?? null;
  }
}
