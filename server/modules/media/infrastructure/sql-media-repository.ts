import type { Database } from "../../../kernel/database";
import type { ImageFile } from "../../../kernel/image";
import type { MediaRepository } from "../application/ports";

const PART_LENGTH = 1_000_000;

export class SqlMediaRepository implements MediaRepository {
  constructor(private readonly db: Database) {}

  async add(id: string, { type, data }: ImageFile) {
    const createdAt = new Date().toISOString();
    const parts = Array.from({ length: Math.ceil(data.length / PART_LENGTH) }, (_, index) => data.slice(index * PART_LENGTH, (index + 1) * PART_LENGTH));
    await this.db.batch(parts.map((part, position) => ({ sql: "INSERT INTO media (id, position, type, data, created_at) VALUES (?, ?, ?, ?, ?)", params: [id, position, type, part, createdAt] })));
  }

  async find(id: string) {
    const rows = await this.db.all<ImageFile>("SELECT type, data FROM media WHERE id = ? ORDER BY position", [id]);
    return rows[0] ? { type: rows[0].type, data: rows.map((row) => row.data).join("") } : null;
  }

  async listBefore(createdAt: string) {
    return (await this.db.all<{ id: string }>("SELECT id FROM media WHERE position = 0 AND created_at < ?", [createdAt])).map((row) => row.id);
  }

  async remove(ids: string[]) {
    if (ids.length) await this.db.batch(ids.map((id) => ({ sql: "DELETE FROM media WHERE id = ?", params: [id] })));
  }
}
