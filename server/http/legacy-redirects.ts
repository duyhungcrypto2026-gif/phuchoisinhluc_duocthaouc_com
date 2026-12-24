import type { MiddlewareHandler } from "hono";
import type { ArticleService } from "../modules/articles";

/** Sản phẩm đã đổi địa chỉ: slug cũ trên WordPress → slug mới. */
export const RENAMED_PRODUCTS: Record<string, string> = {
  "tinh-chat-mo-tao-kiem-khang-khuan": "tinh-chat-mo-nhat-ban",
};

/** Nhãn cũ có trang tương ứng. Nhãn theo bệnh không còn, chuyển về trang sản phẩm. */
const TAG_TARGETS: Record<string, string> = {
  "dai-loan": "?nhom=dai-loan",
  chao: "?nhom=an-lien",
};

const RULES: [RegExp, (slug: string) => string][] = [
  [/^\/shop(?:\/.*)?$/, () => "/san-pham"],
  [/^\/product\/([^/]+)$/, (slug) => `/san-pham/${RENAMED_PRODUCTS[slug] ?? slug}`],
  [/^\/product-category\/(?:[^/]+\/)*([^/]+)$/, (slug) => `/san-pham?danh-muc=${slug}`],
  [/^\/product-tag\/([^/]+)$/, (slug) => `/san-pham${TAG_TARGETS[slug] ?? ""}`],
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
