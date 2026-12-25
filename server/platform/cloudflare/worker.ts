import { createApp, runSchedule } from "../../app";
import { workersAi, type AiRunner } from "./workers-ai";
import type { Database, Statement } from "../../kernel/database";

type Env = {
  DB: D1Database;
  ASSETS: Fetcher;
  AI?: AiRunner;
  ORDER_LIMITER?: RateLimit;
  ADMIN_TOKEN?: string;
};

function d1Database(d1: D1Database): Database {
  const prepare = ({ sql, params = [] }: Statement) => d1.prepare(sql).bind(...params);
  return {
    async all<Row>(sql: string, params?: Statement["params"]) {
      return (await prepare({ sql, params }).all<Row>()).results;
    },
    async batch(statements) {
      await d1.batch(statements.map(prepare));
    },
  };
}

export default {
  async fetch(request, env, context) {
    if (new URL(request.url).pathname.startsWith("/assets/")) {
      const asset = await env.ASSETS.fetch(request);
      // Tệp chưa có trong lúc đang cập nhật bản mới: không để trình duyệt nhớ lỗi 404 theo hạn một năm trong public/_headers.
      return asset.status === 404 ? new Response("Không có tệp này.", { status: 404, headers: { "Cache-Control": "no-store" } }) : asset;
    }
    const app = createApp({
      db: d1Database(env.DB),
      adminToken: env.ADMIN_TOKEN,
      ai: env.AI && workersAi(env.AI),
      strictSecurity: true,
      clientKey: (incoming) => incoming.headers.get("cf-connecting-ip") ?? "unknown",
      allowAttempt: env.ORDER_LIMITER ? async (key) => (await env.ORDER_LIMITER!.limit({ key })).success : undefined,
      loadTemplate: async (url) => {
        const response = await env.ASSETS.fetch(new URL("/index.html", url.origin));
        if (!response.ok) throw new Error(`Không đọc được index.html: ${response.status}`);
        return response.text();
      },
    });
    return app.fetch(request, env, context);
  },
  async scheduled(_event, env) {
    await runSchedule({ db: d1Database(env.DB), ai: env.AI && workersAi(env.AI), adminToken: env.ADMIN_TOKEN });
  },
} satisfies ExportedHandler<Env>;
