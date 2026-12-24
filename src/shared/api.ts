import type { ApiError, Article, ArticleSummary, Category, CreateOrder, Order, OrderPage, OrderLookup, OrderReceipt, OrderStatus, OrderTracking, Product, ProductPage, ProductPatch, PublicProduct, PublicProductPage, PublicProductSummary, Store, StoreInput, Tag } from "../../shared/contracts";

export class RequestError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly fields: Record<string, string> = {},
  ) {
    super(message);
  }
}

async function request<Result>(path: string, init: { method?: string; body?: unknown; token?: string } = {}): Promise<Result> {
  let response: Response;
  try {
    response = await fetch(`/api${path}`, {
      method: init.method,
      headers: {
        ...(init.body === undefined ? {} : { "Content-Type": "application/json" }),
        ...(init.token ? { Authorization: `Bearer ${init.token}` } : {}),
      },
      body: init.body === undefined ? undefined : JSON.stringify(init.body),
    });
  } catch {
    throw new RequestError(0, "offline", "Không kết nối được. Hãy kiểm tra mạng rồi thử lại.");
  }
  if (response.ok && response.headers.get("Content-Type")?.startsWith("text/csv")) return (await response.blob()) as Result;
  const data: unknown = await response.json().catch(() => null);
  if (response.ok) return data as Result;
  const error = (data as ApiError | null)?.error;
  throw new RequestError(response.status, error?.code ?? "unknown", error?.message ?? "Máy chủ đang gặp sự cố. Hãy thử lại sau.", error?.fields);
}

type Query = Record<string, string | number | boolean | undefined>;
const search = (query: Query) => {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) if (value !== undefined && value !== "") params.set(key, String(value));
  return params.size ? `?${params}` : "";
};

export const api = {
  categories: () => request<Category[]>("/categories"),
  tags: () => request<Tag[]>("/tags"),
  products: (query: Query) => request<PublicProductPage>(`/products${search(query)}`),
  /** Chỉ dùng cho giỏ hàng, khi máy chủ có trả giá. */
  pricedProducts: (query: Query) => request<ProductPage>(`/products${search(query)}`),
  product: (slug: string) => request<PublicProduct>(`/products/${encodeURIComponent(slug)}`),
  related: (slug: string) => request<PublicProductSummary[]>(`/products/${encodeURIComponent(slug)}/related`),
  stores: () => request<Store[]>("/stores"),
  articles: () => request<ArticleSummary[]>("/articles"),
  article: (slug: string) => request<Article>(`/articles/${encodeURIComponent(slug)}`),
  createOrder: (order: CreateOrder) => request<OrderReceipt>("/orders", { method: "POST", body: order }),
  trackOrder: (lookup: OrderLookup) => request<OrderTracking>("/orders/lookup", { method: "POST", body: lookup }),
};

export const adminApi = (token: string) => ({
  orders: (query: Query) => request<OrderPage>(`/admin/orders${search(query)}`, { token }),
  exportOrders: (query: Query) => request<Blob>(`/admin/orders.csv${search(query)}`, { token }),
  changeStatus: (id: string, status: OrderStatus) => request<Order>(`/admin/orders/${id}`, { method: "PATCH", body: { status }, token }),
  products: (query: Query) => request<ProductPage>(`/admin/products${search(query)}`, { token }),
  updateProduct: (slug: string, patch: ProductPatch) => request<Product>(`/admin/products/${encodeURIComponent(slug)}`, { method: "PATCH", body: patch, token }),
  stores: () => request<Store[]>("/admin/stores", { token }),
  addStore: (store: StoreInput) => request<Store>("/admin/stores", { method: "POST", body: store, token }),
  updateStore: (id: string, store: StoreInput) => request<Store>(`/admin/stores/${encodeURIComponent(id)}`, { method: "PUT", body: store, token }),
  removeStore: (id: string) => request<null>(`/admin/stores/${encodeURIComponent(id)}`, { method: "DELETE", token }),
});
