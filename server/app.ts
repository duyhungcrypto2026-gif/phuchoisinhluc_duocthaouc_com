import { Hono, type MiddlewareHandler } from "hono";
import { bodyLimit } from "hono/body-limit";
import { secureHeaders } from "hono/secure-headers";
import type { ApiError } from "../shared/contracts";
import { SHOP_ENABLED } from "../shared/site";
import { adminAuth, adminSession } from "./http/admin-auth";
import { legacyRedirects } from "./http/legacy-redirects";
import { loadInitialData } from "./http/initial-data";
import { renderHead, renderSitemap, resolveMeta } from "./http/seo";
import type { Ai } from "./kernel/ai";
import type { Database } from "./kernel/database";
import { AppError, type ErrorCode } from "./kernel/errors";
import { createArticlesModule } from "./modules/articles";
import { createCatalogModule } from "./modules/catalog";
import { createOrdersModule } from "./modules/orders";
import { createStoresModule } from "./modules/stores";

export type Platform = {
  db: Database;
  adminToken?: string;
  /** Mã SHA-256 của email quản trị; bỏ trống thì dùng giá trị trong admin-auth.ts. */
  adminEmailSha256?: string;
  ai?: Ai;
  loadTemplate(url: URL): Promise<string>;
  allowAttempt?(clientKey: string): Promise<boolean>;
  clientKey(request: Request): string;
  strictSecurity: boolean;
};

/** Trang chỉ dùng khi bán trực tiếp. Lúc tắt bán hàng thì đưa khách về danh sách nơi bán. */
const SHOP_PAGES = ["/gio-hang", "/dat-hang", "/dat-hang/hoan-tat", "/tra-cuu-don", "/huong-dan-mua-hang"];

const IMAGE_UPLOAD_PATH = "/api/admin/article-images";
const MAX_IMAGE_BYTES = 1_500_000;
const MAX_BODY_BYTES = 128 * 1024;
const limitBody = (maxSize: number) => bodyLimit({ maxSize, onError: () => { throw new AppError("invalid", "Dữ liệu gửi lên quá lớn."); } });

const STATUS: Record<ErrorCode, 400 | 401 | 404 | 409 | 429 | 503> = {
  invalid: 400,
  unauthorized: 401,
  not_found: 404,
  conflict: 409,
  price_changed: 409,
  rate_limited: 429,
  unavailable: 503,
};

/** Việc chạy theo lịch của nơi triển khai: viết một bài nháp từ hàng chờ. */
export async function runSchedule({ db, ai }: Pick<Platform, "db" | "ai">) {
  await createArticlesModule(db, ai).writer.writeOnSchedule();
}

export function createApp(platform: Platform, { shop = SHOP_ENABLED } = {}) {
  const limitAttempts: MiddlewareHandler = async (c, next) => {
    const allowed = (await platform.allowAttempt?.(`${c.req.path}:${platform.clientKey(c.req.raw)}`)) ?? true;
    if (!allowed) throw new AppError("rate_limited", "Bạn gửi quá nhiều yêu cầu. Hãy thử lại sau một phút.");
    await next();
  };

  const catalog = createCatalogModule(platform.db, shop);
  const articles = createArticlesModule(platform.db, platform.ai);
  const orders = createOrdersModule(platform.db, catalog.service, limitAttempts);
  const stores = createStoresModule(platform.db);
  const pages = { catalog: catalog.service, articles: articles.service, stores: stores.service, shop };

  const admin = new Hono().use(adminAuth(platform.adminToken)).route("/", catalog.adminRoutes).route("/", orders.adminRoutes).route("/", stores.adminRoutes).route("/", articles.adminRoutes);
  const api = new Hono()
    .use((c, next) => (c.req.path === IMAGE_UPLOAD_PATH ? limitBody(MAX_IMAGE_BYTES) : limitBody(MAX_BODY_BYTES))(c, next))
    .get("/health", async (c) => {
      await platform.db.all("SELECT 1");
      return c.json({ status: "ok" });
    })
    .route("/", catalog.routes)
    .route("/", shop ? orders.routes : new Hono())
    .route("/", articles.routes)
    .route("/", stores.routes)
    .use("/admin/session", limitAttempts)
    .route("/admin/session", adminSession(platform.adminToken, platform.adminEmailSha256))
    .route("/admin", admin)
    .all("*", () => {
      throw new AppError("not_found", "Không có địa chỉ API này.");
    });

  const app = new Hono();
  if (platform.strictSecurity) {
    app.use(
      secureHeaders({
        contentSecurityPolicy: {
          defaultSrc: ["'self'"],
          imgSrc: ["'self'", "data:"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          frameSrc: ["https://www.youtube-nocookie.com"],
          objectSrc: ["'none'"],
          baseUri: ["'self'"],
          formAction: ["'self'"],
          frameAncestors: ["'self'"],
        },
        referrerPolicy: "strict-origin-when-cross-origin",
      }),
    );
  }

  app.route("/api", api);
  app.get("/robots.txt", (c) => c.text(`User-agent: *\nDisallow: /api/\nDisallow: /admin\nSitemap: ${new URL(c.req.url).origin}/sitemap.xml\n`));
  app.get("/sitemap.xml", async (c) => c.body(await renderSitemap(new URL(c.req.url).origin, pages), 200, { "Content-Type": "application/xml; charset=utf-8" }));
  app.use(legacyRedirects(articles.service));
  app.get("/quan-tri", (c) => c.redirect("/admin", 301));
  if (!shop) app.on("GET", SHOP_PAGES, (c) => c.redirect("/lien-he", 302));
  app.get("*", async (c) => {
    const url = new URL(c.req.url);
    const [template, meta, data] = await Promise.all([
      platform.loadTemplate(url),
      resolveMeta(url, pages),
      loadInitialData(url, pages),
    ]);
    return c.html(renderHead(template, meta, url, data), meta.status, { "Cache-Control": "no-cache" });
  });

  app.onError((error, c) => {
    if (error instanceof AppError) {
      const body: ApiError = { error: { code: error.code, message: error.message, ...(error.fields ? { fields: error.fields } : {}) } };
      return c.json(body, STATUS[error.code]);
    }
    console.error(error);
    return c.json<ApiError>({ error: { code: "internal", message: "Máy chủ đang gặp sự cố. Hãy thử lại sau." } }, 500);
  });
  return app;
}
