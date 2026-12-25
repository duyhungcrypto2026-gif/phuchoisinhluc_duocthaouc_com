import type { ProductSort } from "./contracts";

export type ProductListFilter = { category?: string; tag?: string; q?: string; sort?: ProductSort };

/** Khoá dữ liệu dùng chung: máy chủ nhúng sẵn dữ liệu vào trang theo đúng khoá mà giao diện sẽ đọc. */
export const queryKeys = {
  categories: ["categories"],
  tags: ["tags"],
  stores: ["stores"],
  articles: ["articles"],
  article: (slug: string) => ["article", slug],
  articleProducts: (slug: string) => ["article", slug, "products"],
  homeProducts: ["products", "home"],
  productList: (filter: ProductListFilter) => ["products", "list", filter],
  product: (slug: string) => ["product", slug],
  relatedProducts: (slug: string) => ["products", "related", slug],
} as const;

export const SORT_PARAMS: Record<string, ProductSort> = { "gia-tang": "price-asc", "gia-giam": "price-desc" };

export const readListFilter = (params: URLSearchParams): ProductListFilter => ({
  category: params.get("danh-muc") || undefined,
  tag: params.get("nhom") || undefined,
  q: params.get("q")?.trim() || undefined,
  sort: SORT_PARAMS[params.get("sap-xep") ?? ""],
});

export const HOME_PRODUCTS = 8;
export const INITIAL_DATA_ID = "du-lieu-trang";
export type InitialData = { key: readonly unknown[]; data: unknown }[];
