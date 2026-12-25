import type { Database } from "../../../kernel/database";
import type { AiSettingsRepository } from "../application/ports";

export class SqlAiSettingsRepository implements AiSettingsRepository {
  constructor(private readonly db: Database) {}

  async all() {
    return new Map((await this.db.all<{ key: string; value: string }>("SELECT key, value FROM ai_settings")).map(({ key, value }) => [key, value]));
  }

  async set(key: string, value: string) {
    await this.db.batch([{ sql: "INSERT OR REPLACE INTO ai_settings (key, value) VALUES (?, ?)", params: [key, value] }]);
  }

  async remove(key: string) {
    await this.db.batch([{ sql: "DELETE FROM ai_settings WHERE key = ?", params: [key] }]);
  }
}
