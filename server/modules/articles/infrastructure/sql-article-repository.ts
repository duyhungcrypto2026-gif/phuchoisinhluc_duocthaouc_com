import type { ArticleStatus, ArticleTopic } from "../../../../shared/contracts";
import type { Database } from "../../../kernel/database";
import type { ArticleRepository, SavedArticle } from "../application/ports";
import { articles } from "./content";

type Row = { slug: string; topic: ArticleTopic; title: string; summary: string; body: string; sources: string; image: string | null; status: ArticleStatus; ai_written: number; notes: string; created_at: string; updated_at: string; image_credit: string | null };

const COLUMNS = "slug, topic, title, summary, body, sources, image, status, ai_written, notes, created_at, updated_at, image_credit";
const toArticle = ({ sources, image, ai_written, notes, created_at, updated_at, image_credit, ...row }: Row): SavedArticle => ({
  ...row,
  sources: JSON.parse(sources) as SavedArticle["sources"],
  image: image ?? undefined,
  imageCredit: image_credit ? (JSON.parse(image_credit) as SavedArticle["imageCredit"]) : undefined,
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
        sql: `INSERT OR REPLACE INTO articles (${COLUMNS}) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        params: [article.slug, article.topic, article.title, article.summary, article.body, JSON.stringify(article.sources), article.image ?? null, article.status, Number(article.aiWritten), JSON.stringify(article.notes), article.createdAt, article.updatedAt, article.image && article.imageCredit ? JSON.stringify(article.imageCredit) : null],
      },
    ]);
  }

  async remove(slug: string) {
    await this.db.batch([{ sql: "DELETE FROM articles WHERE slug = ?", params: [slug] }]);
  }
}
