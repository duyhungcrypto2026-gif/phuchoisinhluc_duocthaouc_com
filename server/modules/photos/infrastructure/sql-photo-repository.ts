import type { Database } from "../../../kernel/database";
import type { PhotoRepository, PhotoSettingsRepository, PhotoSlot, StoredPhoto } from "../application/ports";

const COLUMNS = "id, article_slug AS articleSlug, slot, provider, author, page_url AS pageUrl, image_url AS imageUrl, alt, preview, drive_id AS driveId, redesign";

export class SqlPhotoRepository implements PhotoRepository {
  constructor(private readonly db: Database) {}

  slots(articleSlug: string) {
    return this.db.all<PhotoSlot>("SELECT slot AS key, label, query, page FROM photo_slots WHERE article_slug = ? ORDER BY position", [articleSlug]);
  }

  photos(articleSlug: string) {
    return this.db.all<StoredPhoto>(`SELECT ${COLUMNS} FROM photos WHERE article_slug = ? ORDER BY slot, position`, [articleSlug]);
  }

  async find(id: string) {
    return (await this.db.all<StoredPhoto & { articleSlug: string }>(`SELECT ${COLUMNS} FROM photos WHERE id = ?`, [id]))[0] ?? null;
  }

  async replaceSlot(articleSlug: string, position: number, { key, label, query, page }: PhotoSlot, photos: StoredPhoto[]) {
    const createdAt = new Date().toISOString();
    await this.db.batch([
      { sql: "INSERT OR REPLACE INTO photo_slots (article_slug, slot, position, label, query, page) VALUES (?, ?, ?, ?, ?, ?)", params: [articleSlug, key, position, label, query, page] },
      { sql: "DELETE FROM photos WHERE article_slug = ? AND slot = ?", params: [articleSlug, key] },
      ...photos.map((photo, index) => ({
        sql: "INSERT INTO photos (id, article_slug, slot, position, provider, author, page_url, image_url, alt, preview, drive_id, redesign, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
        params: [photo.id, articleSlug, key, index, photo.provider, photo.author, photo.pageUrl, photo.imageUrl, photo.alt, photo.preview, photo.driveId, photo.redesign, createdAt],
      })),
    ]);
  }

  async removeSlotsExcept(articleSlug: string, keys: string[]) {
    const others = `article_slug = ? AND slot NOT IN (${keys.map(() => "?").join(",")})`;
    await this.db.batch(["photos", "photo_slots"].map((table) => ({ sql: `DELETE FROM ${table} WHERE ${others}`, params: [articleSlug, ...keys] })));
  }

  async setRedesign(id: string, image: string) {
    await this.db.batch([{ sql: "UPDATE photos SET redesign = ? WHERE id = ?", params: [image, id] }]);
  }

  async redesigns() {
    return (await this.db.all<{ redesign: string }>("SELECT redesign FROM photos WHERE redesign IS NOT NULL")).map((row) => row.redesign);
  }

  async keepArticles(slugs: string[]) {
    const known = new Set(slugs);
    const gone = (await this.db.all<{ slug: string }>("SELECT DISTINCT article_slug AS slug FROM photo_slots")).filter(({ slug }) => !known.has(slug));
    if (gone.length) await this.db.batch(gone.flatMap(({ slug }) => ["photos", "photo_slots"].map((table) => ({ sql: `DELETE FROM ${table} WHERE article_slug = ?`, params: [slug] }))));
  }
}

export class SqlPhotoSettingsRepository implements PhotoSettingsRepository {
  constructor(private readonly db: Database) {}

  async all() {
    return new Map((await this.db.all<{ key: string; value: string }>("SELECT key, value FROM photo_settings")).map(({ key, value }) => [key, value]));
  }

  async set(key: string, value: string) {
    await this.db.batch([{ sql: "INSERT OR REPLACE INTO photo_settings (key, value) VALUES (?, ?)", params: [key, value] }]);
  }

  async remove(key: string) {
    await this.db.batch([{ sql: "DELETE FROM photo_settings WHERE key = ?", params: [key] }]);
  }
}
