import type { PublicProductSummary, ProductPicks } from "../../../../shared/contracts";
import type { ArticleText } from "../domain/rules";

/** Module bài viết và sản phẩm được nối vào đây trong app.ts. */
export interface ArticleSource {
  /** Bài đang hiện cho khách. Báo lỗi not_found khi không có. */
  getPublished(slug: string): Promise<ArticleText>;
  /** Cả bài nháp, dùng cho trang quản trị. */
  find(slug: string): Promise<ArticleText>;
  titles(): Promise<Map<string, string>>;
}
export interface ProductSource {
  /** Mọi sản phẩm đang hiện. */
  list(): Promise<PublicProductSummary[]>;
}

export type ClickCount = { articleSlug: string; productSlug: string; count: number };

export interface SuggestionRepository {
  findPicks(articleSlug: string): Promise<ProductPicks>;
  savePicks(articleSlug: string, picks: ProductPicks): Promise<void>;
  addClick(day: string, articleSlug: string, productSlug: string): Promise<void>;
  /** Nhiều lượt bấm nhất trước. */
  countClicks(sinceDay: string): Promise<ClickCount[]>;
}
