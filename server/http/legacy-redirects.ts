import type { MiddlewareHandler } from "hono";
import type { ArticleService } from "../modules/articles";

const RULES: [RegExp, (slug: string) => string][] = [
  [/^\/shop(?:\/.*)?$/, () => "/san-pham"],
  [/^\/product\/([^/]+)$/, (slug) => `/san-pham/${slug}`],
  [/^\/product-category\/(?:[^/]+\/)*([^/]+)$/, (slug) => `/san-pham?danh-muc=${slug}`],
  [/^\/product-tag\/([^/]+)$/, (slug) => `/san-pham?cong-dung=${slug}`],
  [/^\/cart$/, () => "/gio-hang"],
  [/^\/checkout$/, () => "/dat-hang"],
  [/^\/(?:contact-us|contact-us-2|contact-us-3)$/, () => "/lien-he"],
  [/^\/(?:blog|kien-thuc-chua-benh|nguoi-that-viec-that|category\/.+)$/, () => "/bai-viet"],
];

/** Bài cũ nằm ở /năm/tháng/ngày/slug, WordPress cũng nhận /slug. */
const ARTICLE = /^(?:\/\d{4}\/\d{2}\/\d{2})?\/([^/]+)$/;

export const legacyRedirects = (articles: ArticleService): MiddlewareHandler => async (c, next) => {
  const path = c.req.path.replace(/\/+$/, "");
  for (const [pattern, target] of RULES) {
    const match = pattern.exec(path);
    if (match) return c.redirect(target(match[1] ?? ""), 301);
  }
  const replacement = await articles.findReplacement(ARTICLE.exec(path)?.[1] ?? "");
  if (replacement) return c.redirect(`/bai-viet/${replacement}`, 301);
  await next();
};
