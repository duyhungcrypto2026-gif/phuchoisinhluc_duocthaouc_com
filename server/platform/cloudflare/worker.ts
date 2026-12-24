import { createApp } from "../../app";
import type { Database, Statement } from "../../kernel/database";

type Env = {
  DB: D1Database;
  ASSETS: Fetcher;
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
  fetch(request, env, context) {
    const app = createApp({
      db: d1Database(env.DB),
      adminToken: env.ADMIN_TOKEN,
      strictSecurity: true,
      clientKey: (incoming) => incoming.headers.get("cf-connecting-ip") ?? "unknown",
      allowOrder: env.ORDER_LIMITER ? async (key) => (await env.ORDER_LIMITER!.limit({ key })).success : undefined,
      loadTemplate: async (url) => {
        const response = await env.ASSETS.fetch(new URL("/index.html", url.origin));
        if (!response.ok) throw new Error(`Không đọc được index.html: ${response.status}`);
        return response.text();
      },
    });
    return app.fetch(request, env, context);
  },
} satisfies ExportedHandler<Env>;
