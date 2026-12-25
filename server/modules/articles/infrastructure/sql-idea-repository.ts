import { writingSettingsSchema, type ArticleIdea, type ArticleIdeaInput, type ArticleTopic, type WritingSettings } from "../../../../shared/contracts";
import type { Database } from "../../../kernel/database";
import type { IdeaRepository } from "../application/ports";

type Row = { id: string; topic: ArticleTopic; title: string; search_term: string; source_urls: string; status: ArticleIdea["status"]; error: string };

const SETTINGS = "writing";
const DEFAULT_SETTINGS: WritingSettings = { automatic: true, articlesPerRun: 1, publishMode: "manual", imagesPerArticle: 2, chartsPerArticle: 1 };
const COLUMNS = "id, topic, title, search_term, source_urls, status, error";
/** Quá thời gian này thì coi như lượt viết trước đã hỏng giữa chừng. */
const STUCK_MS = 15 * 60_000;
const toIdea = ({ search_term, source_urls, ...row }: Row): ArticleIdea => ({ ...row, searchTerm: search_term, sourceUrls: JSON.parse(source_urls) as string[] });

export class SqlIdeaRepository implements IdeaRepository {
  constructor(private readonly db: Database) {}

  async list() {
    return (await this.db.all<Row>(`SELECT ${COLUMNS} FROM article_ideas ORDER BY created_at, id`)).map(toIdea);
  }

  async add(ideas: (ArticleIdeaInput & { id: string })[]) {
    const now = Date.now();
    await this.db.batch(
      ideas.map((idea, index) => ({
        sql: "INSERT INTO article_ideas (id, topic, title, search_term, source_urls, created_at) VALUES (?, ?, ?, ?, ?, ?)",
        params: [idea.id, idea.topic, idea.title, idea.searchTerm, JSON.stringify(idea.sourceUrls), new Date(now + index).toISOString()],
      })),
    );
  }

  async claim(id?: string) {
    const stuck = new Date(Date.now() - STUCK_MS).toISOString();
    const free = "(status <> 'writing' OR started_at < ?)";
    const target = id ? `id = ? AND ${free}` : `id = (SELECT id FROM article_ideas WHERE status = 'waiting' OR (status = 'writing' AND started_at < ?) ORDER BY created_at, id LIMIT 1)`;
    const [row] = await this.db.all<Row>(`UPDATE article_ideas SET status = 'writing', error = '', started_at = ? WHERE ${target} RETURNING ${COLUMNS}`, [new Date().toISOString(), ...(id ? [id] : []), stuck]);
    return row ? toIdea(row) : null;
  }

  async fail(id: string, error: string) {
    await this.db.batch([{ sql: "UPDATE article_ideas SET status = 'failed', error = ? WHERE id = ?", params: [error, id] }]);
  }

  async remove(id: string) {
    await this.db.batch([{ sql: "DELETE FROM article_ideas WHERE id = ?", params: [id] }]);
  }

  async getSettings() {
    const rows = await this.db.all<{ key: string; value: string }>("SELECT key, value FROM article_settings");
    const values = new Map(rows.map(({ key, value }) => [key, value]));
    const saved = writingSettingsSchema.safeParse(JSON.parse(values.get(SETTINGS) ?? "null"));
    // auto_write là công tắc của bản trước, khi chưa có các lựa chọn khác.
    return saved.success ? saved.data : { ...DEFAULT_SETTINGS, automatic: values.get("auto_write") === "1" };
  }

  async saveSettings(settings: WritingSettings) {
    await this.db.batch([{ sql: "INSERT OR REPLACE INTO article_settings (key, value) VALUES (?, ?)", params: [SETTINGS, JSON.stringify(settings)] }]);
  }
}
