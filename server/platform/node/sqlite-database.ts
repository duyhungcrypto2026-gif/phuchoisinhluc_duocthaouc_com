import { mkdirSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import type { Database } from "../../kernel/database";

export function openSqlite(file: string, migrationsDir: string): Database {
  if (file !== ":memory:") mkdirSync(path.dirname(file), { recursive: true });
  const db = new DatabaseSync(file);
  db.exec("PRAGMA foreign_keys = ON; CREATE TABLE IF NOT EXISTS applied_migrations (name TEXT PRIMARY KEY)");
  const transaction = (work: () => void) => {
    db.exec("BEGIN");
    try {
      work();
      db.exec("COMMIT");
    } catch (error) {
      db.exec("ROLLBACK");
      throw error;
    }
  };
  const applied = new Set(db.prepare("SELECT name FROM applied_migrations").all().map((row) => row.name));
  for (const name of readdirSync(migrationsDir).filter((entry) => entry.endsWith(".sql")).sort()) {
    if (applied.has(name)) continue;
    transaction(() => {
      db.exec(readFileSync(path.join(migrationsDir, name), "utf8"));
      db.prepare("INSERT INTO applied_migrations (name) VALUES (?)").run(name);
    });
  }
  return {
    async all<Row>(sql: string, params: (string | number | null)[] = []) {
      return db.prepare(sql).all(...params) as Row[];
    },
    async batch(statements) {
      transaction(() => {
        for (const { sql, params = [] } of statements) db.prepare(sql).run(...params);
      });
    },
  };
}
