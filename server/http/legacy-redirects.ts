import type { MiddlewareHandler } from "hono";

const RULES: [RegExp, (slug: string) => string][] = [
  [/^\/shop(?:\/.*)?$/, () => "/san-pham"],
  [/^\/product\/([^/]+)$/, (slug) => `/san-pham/${slug}`],
  [/^\/product-category\/(?:[^/]+\/)*([^/]+)$/, (slug) => `/san-pham?danh-muc=${slug}`],
  [/^\/product-tag\/([^/]+)$/, (slug) => `/san-pham?cong-dung=${slug}`],
  [/^\/cart$/, () => "/gio-hang"],
  [/^\/checkout$/, () => "/dat-hang"],
  [/^\/contact-us-3$/, () => "/lien-he"],
];

export const legacyRedirects: MiddlewareHandler = async (c, next) => {
  const path = c.req.path.replace(/\/+$/, "");
  for (const [pattern, target] of RULES) {
    const match = pattern.exec(path);
    if (match) return c.redirect(target(match[1] ?? ""), 301);
  }
  await next();
};
