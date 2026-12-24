import type { ApiError, Article, ArticleSummary, Category, CreateOrder, Order, OrderPage, OrderReceipt, OrderStatus, Product, ProductPage, ProductPatch, Tag } from "../../shared/contracts";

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
  products: (query: Query) => request<ProductPage>(`/products${search(query)}`),
  product: (slug: string) => request<Product>(`/products/${encodeURIComponent(slug)}`),
  articles: () => request<ArticleSummary[]>("/articles"),
  article: (slug: string) => request<Article>(`/articles/${encodeURIComponent(slug)}`),
  createOrder: (order: CreateOrder) => request<OrderReceipt>("/orders", { method: "POST", body: order }),
};

export const adminApi = (token: string) => ({
  orders: (query: Query) => request<OrderPage>(`/admin/orders${search(query)}`, { token }),
  changeStatus: (id: string, status: OrderStatus) => request<Order>(`/admin/orders/${id}`, { method: "PATCH", body: { status }, token }),
  products: (query: Query) => request<ProductPage>(`/admin/products${search(query)}`, { token }),
  updateProduct: (slug: string, patch: ProductPatch) => request<Product>(`/admin/products/${encodeURIComponent(slug)}`, { method: "PATCH", body: patch, token }),
});
