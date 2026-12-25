import path from "node:path";
import { createApp, type Platform } from "../server/app";
import { createSession } from "../server/http/admin-auth";
import { openSqlite } from "../server/platform/node/sqlite-database";
import type { CreateOrder } from "../shared/contracts";

export const ADMIN_TOKEN = "test-admin-token-0123456789";

export const adminHeaders = { Authorization: `Bearer ${await createSession(ADMIN_TOKEN)}` };

export function createTestApp(overrides: Partial<Platform> = {}, { shop = true } = {}) {
  const db = openSqlite(":memory:", path.resolve("migrations"));
  return createApp({
    db,
    adminToken: ADMIN_TOKEN,
    strictSecurity: true,
    clientKey: () => "test",
    loadTemplate: async () => "<html><head><!--head--></head></html>",
    ...overrides,
  }, { shop });
}

export const orderInput = (overrides: Partial<CreateOrder> = {}): CreateOrder => ({
  id: crypto.randomUUID(),
  customer: { name: "Nguyễn Văn Thử", phone: "0912 345 678", address: "12 Đường Thử, Quận 1, TP.HCM" },
  items: [{ slug: "organic-tamari", quantity: 2 }],
  expectedTotal: 500_000,
  ...overrides,
});

export const json = (body: unknown, headers: Record<string, string> = {}, method = "POST"): RequestInit => ({
  method,
  headers: { "Content-Type": "application/json", ...headers },
  body: JSON.stringify(body),
});
