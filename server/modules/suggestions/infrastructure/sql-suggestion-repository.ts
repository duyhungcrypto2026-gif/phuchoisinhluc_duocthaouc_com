import type { ProductPicks } from "../../../../shared/contracts";
import type { Database } from "../../../kernel/database";
import type { ClickCount, SuggestionRepository } from "../application/ports";

const MAX_ROWS = 100;

export class SqlSuggestionRepository implements SuggestionRepository {
  constructor(private readonly db: Database) {}

  async findPicks(articleSlug: string): Promise<ProductPicks> {
    const [row] = await this.db.all<{ mode: "manual" | "off"; product_slugs: string }>("SELECT mode, product_slugs FROM article_products WHERE article_slug = ?", [articleSlug]);
    return row ? { mode: row.mode, slugs: JSON.parse(row.product_slugs) as string[] } : { mode: "auto", slugs: [] };
  }

  async savePicks(articleSlug: string, { mode, slugs }: ProductPicks) {
    await this.db.batch([
      mode === "auto"
        ? { sql: "DELETE FROM article_products WHERE article_slug = ?", params: [articleSlug] }
        : { sql: "INSERT OR REPLACE INTO article_products (article_slug, mode, product_slugs) VALUES (?, ?, ?)", params: [articleSlug, mode, JSON.stringify(slugs)] },
    ]);
  }

  async addClick(day: string, articleSlug: string, productSlug: string) {
    await this.db.batch([{ sql: "INSERT INTO contact_clicks (day, article_slug, product_slug, count) VALUES (?, ?, ?, 1) ON CONFLICT (day, article_slug, product_slug) DO UPDATE SET count = count + 1", params: [day, articleSlug, productSlug] }]);
  }

  countClicks(sinceDay: string) {
    return this.db.all<ClickCount>(
      "SELECT article_slug AS articleSlug, product_slug AS productSlug, sum(count) AS count FROM contact_clicks WHERE day >= ? GROUP BY article_slug, product_slug ORDER BY count DESC, article_slug LIMIT ?",
      [sinceDay, MAX_ROWS],
    );
  }
}
