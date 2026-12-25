import type { ArticlePhotos, ArticleProducts, PhotoProviderId, PhotoSearch, PhotoSettings, ContactClicks, ManagedProductPicks, ProductPicks, AdminSignIn, AiChoice, AiChoices, AiModel, AiProviderId, AiSettings, AiTask, AiTestResult, ApiError, Article, ArticleIdeaInput, ArticleInput, ArticleQueue, ArticleSummary, Category, CreateOrder, ImageUpload, ManagedArticle, Order, OrderPage, OrderLookup, OrderReceipt, OrderStatus, OrderTracking, Product, ProductInput, ProductPage, ProductPatch, PublicProduct, PublicProductPage, PublicProductSummary, Store, StoreInput, Tag, WritingSettings } from "../../shared/contracts";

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
  if (response.ok && /^(?:text\/csv|image\/)/.test(response.headers.get("Content-Type") ?? "")) return (await response.blob()) as Result;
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
  articleProducts: (slug: string) => request<ArticleProducts>(`/articles/${encodeURIComponent(slug)}/products`),
  /** Chỉ để thống kê: không chờ kết quả và không báo lỗi cho khách. */
  countContactClick: (article: string, product: string) => void request(`/articles/${encodeURIComponent(article)}/products/${encodeURIComponent(product)}/clicks`, { method: "POST" }).catch(() => undefined),
  createOrder: (order: CreateOrder) => request<OrderReceipt>("/orders", { method: "POST", body: order }),
  trackOrder: (lookup: OrderLookup) => request<OrderTracking>("/orders/lookup", { method: "POST", body: lookup }),
};

export const signIn = (credentials: AdminSignIn) => request<{ token: string }>("/admin/session", { method: "POST", body: credentials });

/** onExpired chạy khi máy chủ báo phiên đăng nhập đã hết. */
export const adminApi = (token: string, onExpired: () => void) => {
  const call = async <Result>(path: string, init: { method?: string; body?: unknown } = {}): Promise<Result> => {
    try {
      return await request<Result>(`/admin${path}`, { ...init, token });
    } catch (error) {
      if (error instanceof RequestError && error.status === 401) onExpired();
      throw error;
    }
  };
  return {
    orders: (query: Query) => call<OrderPage>(`/orders${search(query)}`),
    exportOrders: (query: Query) => call<Blob>(`/orders.csv${search(query)}`),
    changeStatus: (id: string, status: OrderStatus) => call<Order>(`/orders/${id}`, { method: "PATCH", body: { status } }),
    products: (query: Query) => call<ProductPage>(`/products${search(query)}`),
    product: (slug: string) => call<Product>(`/products/${encodeURIComponent(slug)}`),
    productOptions: () => call<{ categories: Category[]; tags: Tag[] }>("/product-options"),
    addProduct: (product: ProductInput) => call<Product>("/products", { method: "POST", body: product }),
    replaceProduct: (slug: string, product: ProductInput) => call<Product>(`/products/${encodeURIComponent(slug)}`, { method: "PUT", body: product }),
    removeProduct: (slug: string) => call<null>(`/products/${encodeURIComponent(slug)}`, { method: "DELETE" }),
    updateProduct: (slug: string, patch: ProductPatch) => call<Product>(`/products/${encodeURIComponent(slug)}`, { method: "PATCH", body: patch }),
    stores: () => call<Store[]>("/stores"),
    addStore: (store: StoreInput) => call<Store>("/stores", { method: "POST", body: store }),
    updateStore: (id: string, store: StoreInput) => call<Store>(`/stores/${encodeURIComponent(id)}`, { method: "PUT", body: store }),
    removeStore: (id: string) => call<null>(`/stores/${encodeURIComponent(id)}`, { method: "DELETE" }),
    articles: () => call<ManagedArticle[]>("/articles"),
    addArticle: (article: ArticleInput) => call<ManagedArticle>("/articles", { method: "POST", body: article }),
    updateArticle: (slug: string, article: ArticleInput) => call<ManagedArticle>(`/articles/${encodeURIComponent(slug)}`, { method: "PUT", body: article }),
    removeArticle: (slug: string) => call<null>(`/articles/${encodeURIComponent(slug)}`, { method: "DELETE" }),
    articleProducts: (slug: string) => call<ManagedProductPicks>(`/articles/${encodeURIComponent(slug)}/products`),
    saveArticleProducts: (slug: string, picks: ProductPicks) => call<ManagedProductPicks>(`/articles/${encodeURIComponent(slug)}/products`, { method: "PUT", body: picks }),
    suggestArticleProducts: (slug: string) => call<{ slugs: string[] }>(`/articles/${encodeURIComponent(slug)}/products/suggest`, { method: "POST" }),
    articlePhotos: (slug: string) => call<ArticlePhotos>(`/articles/${encodeURIComponent(slug)}/photos`),
    searchPhotos: (slug: string, search: PhotoSearch) => call<ArticlePhotos & { notice: string }>(`/articles/${encodeURIComponent(slug)}/photos`, { method: "POST", body: search }),
    photoFile: (id: string) => call<Blob>(`/photos/${id}/file`),
    redesignPhoto: (id: string, image: ImageUpload) => call<ArticlePhotos>(`/photos/${id}/redesign`, { method: "POST", body: image }),
    photoSettings: () => call<PhotoSettings>("/photo-settings"),
    setPhotoKey: (provider: PhotoProviderId, key: string) => call<PhotoSettings>(`/photo-settings/keys/${provider}`, { method: "PUT", body: { key } }),
    removePhotoKey: (provider: PhotoProviderId) => call<PhotoSettings>(`/photo-settings/keys/${provider}`, { method: "DELETE" }),
    createDriveScript: (folder: string) => call<{ script: string }>("/photo-settings/drive/script", { method: "POST", body: { folder } }),
    connectDrive: (url: string) => call<PhotoSettings>("/photo-settings/drive", { method: "PUT", body: { url } }),
    removeDrive: () => call<PhotoSettings>("/photo-settings/drive", { method: "DELETE" }),
    contactClicks: () => call<ContactClicks>("/contact-clicks"),
    uploadImage: (image: ImageUpload) => call<{ image: string }>("/media", { method: "POST", body: image }),
    readImageLink: (url: string) => call<Blob>("/media/from-link", { method: "POST", body: { url } }),
    drawImage: (description: string) => call<{ image: string }>("/article-images/draw", { method: "POST", body: { description } }),
    ideas: () => call<ArticleQueue>("/article-ideas"),
    addIdea: (idea: ArticleIdeaInput) => call<ArticleQueue>("/article-ideas", { method: "POST", body: idea }),
    suggestIdeas: () => call<ArticleQueue>("/article-ideas/suggest", { method: "POST" }),
    saveWritingSettings: (settings: WritingSettings) => call<ArticleQueue>("/article-ideas/settings", { method: "PUT", body: settings }),
    writeIdea: (id: string) => call<ManagedArticle>(`/article-ideas/${encodeURIComponent(id)}/write`, { method: "POST" }),
    removeIdea: (id: string) => call<null>(`/article-ideas/${encodeURIComponent(id)}`, { method: "DELETE" }),
    ai: () => call<AiSettings>("/ai"),
    setAiChoices: (choices: AiChoices) => call<AiSettings>("/ai/choices", { method: "PUT", body: choices }),
    setAiKey: (provider: AiProviderId, key: string) => call<AiSettings>(`/ai/keys/${provider}`, { method: "PUT", body: { key } }),
    removeAiKey: (provider: AiProviderId) => call<AiSettings>(`/ai/keys/${provider}`, { method: "DELETE" }),
    aiModels: (provider: AiProviderId, task: AiTask) => call<AiModel[]>(`/ai/models/${provider}/${task}`),
    testAi: (task: AiTask, choice: AiChoice) => call<AiTestResult>(`/ai/test/${task}`, { method: "POST", body: choice }),
  };
};
export type AdminApi = ReturnType<typeof adminApi>;
