import { z } from "zod";
import { MAX_QUANTITY } from "./constants";

z.config({ jitless: true });

export const categorySchema = z.object({
  slug: z.string(),
  name: z.string(),
  image: z.string(),
  productCount: z.number().int(),
});
export type Category = z.infer<typeof categorySchema>;

export const tagSchema = z.object({ slug: z.string(), name: z.string() });
export type Tag = z.infer<typeof tagSchema>;

export const productSchema = z.object({
  slug: z.string(),
  name: z.string(),
  price: z.number().int().nonnegative(),
  compareAtPrice: z.number().int().nullable(),
  images: z.array(z.string()),
  summary: z.string(),
  description: z.string(),
  categorySlug: z.string().nullable(),
  tagSlugs: z.array(z.string()),
  featured: z.boolean(),
  active: z.boolean(),
});
export type Product = z.infer<typeof productSchema>;
/** Dùng trong danh sách, không kèm mô tả dài để tải nhanh. */
export type ProductSummary = Omit<Product, "description">;
/** Bản cho khách xem. Không có giá khi trang không bán trực tiếp (SHOP_ENABLED trong site.ts). */
type Public<T extends Product | ProductSummary> = Omit<T, "price" | "compareAtPrice"> & Partial<Pick<T, "price" | "compareAtPrice">>;
export type PublicProduct = Public<Product>;
export type PublicProductSummary = Public<ProductSummary>;

export const productSortSchema = z.enum(["price-asc", "price-desc"]);
export type ProductSort = z.infer<typeof productSortSchema>;

export const productQuerySchema = z.object({
  category: z.string().max(100).optional(),
  tag: z.string().max(100).optional(),
  q: z.string().trim().max(100).optional(),
  featured: z.stringbool().optional(),
  sort: productSortSchema.optional(),
  slugs: z
    .string()
    .max(5000)
    .transform((value) => value.split(",").filter(Boolean).slice(0, 50))
    .optional(),
  page: z.coerce.number().int().min(1).max(1000).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(12),
});
export type ProductQuery = z.infer<typeof productQuerySchema>;

export type ProductPage = { items: ProductSummary[]; total: number; page: number; pageSize: number };
export type PublicProductPage = Omit<ProductPage, "items"> & { items: PublicProductSummary[] };

export const productPatchSchema = z
  .object({ price: z.number().int().min(0).max(1_000_000_000), active: z.boolean(), featured: z.boolean() })
  .partial()
  .refine((patch) => Object.keys(patch).length > 0, "Chưa có thay đổi nào.");
export type ProductPatch = z.infer<typeof productPatchSchema>;

const phoneSchema = z
  .string()
  .transform((value) => value.replace(/[\s.-]/g, "").replace(/^\+84/, "0"))
  .pipe(z.string().regex(/^0\d{9}$/, "Số điện thoại cần 10 chữ số, bắt đầu bằng 0."));

export const customerSchema = z.object({
  name: z.string().trim().min(2, "Nhập họ tên của bạn.").max(100, "Họ tên quá dài."),
  phone: phoneSchema,
  address: z.string().trim().min(8, "Nhập địa chỉ đầy đủ để giao hàng.").max(300, "Địa chỉ quá dài."),
  note: z.string().trim().max(500, "Ghi chú tối đa 500 ký tự.").default(""),
});
export type Customer = z.infer<typeof customerSchema>;

export const createOrderSchema = z.object({
  id: z.uuid(),
  customer: customerSchema,
  items: z
    .array(z.object({ slug: z.string().max(200), quantity: z.number().int().min(1).max(MAX_QUANTITY) }))
    .min(1, "Giỏ hàng đang trống.")
    .max(50),
  expectedTotal: z.number().int().nonnegative(),
});
export type CreateOrder = z.input<typeof createOrderSchema>;

export const orderStatusSchema = z.enum(["new", "confirmed", "shipping", "done", "cancelled"]);
export type OrderStatus = z.infer<typeof orderStatusSchema>;

export type OrderLine = { slug: string; name: string; unitPrice: number; quantity: number };
export type Order = {
  id: string;
  code: string;
  status: OrderStatus;
  customer: Customer;
  lines: OrderLine[];
  total: number;
  createdAt: string;
};
export type OrderReceipt = Pick<Order, "code" | "lines" | "total" | "createdAt">;
export const orderLookupSchema = z.object({
  code: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^PH[2-9A-Z]{7}$/, "Mã đơn gồm PH và 7 ký tự, ví dụ PH7K2M9QA."),
  phone: phoneSchema,
});
export type OrderLookup = z.input<typeof orderLookupSchema>;
export type OrderTracking = OrderReceipt & { status: OrderStatus };
export type OrderPage = { items: Order[]; total: number; page: number; pageSize: number };

export const storeInputSchema = z.object({
  area: z.string().trim().min(2, "Nhập khu vực, ví dụ Hà Nội.").max(60, "Khu vực quá dài."),
  name: z.string().trim().min(2, "Nhập tên nơi bán.").max(120, "Tên quá dài."),
  address: z.string().trim().max(300, "Địa chỉ quá dài.").default(""),
  phones: z
    .array(
      z
        .string()
        .transform((value) => value.replace(/[\s.()-]/g, ""))
        .pipe(z.string().regex(/^\+?\d{8,14}$/, "Số điện thoại chưa đúng.")),
    )
    .max(5, "Tối đa 5 số điện thoại.")
    .default([]),
  website: z.union([z.literal(""), z.url({ protocol: /^https?$/ }).max(300)], "Link chưa đúng, ví dụ https://shopee.vn/ten-gian-hang.").default(""),
  note: z.string().trim().max(200, "Ghi chú tối đa 200 ký tự.").default(""),
  active: z.boolean().default(true),
});
export type StoreInput = z.infer<typeof storeInputSchema>;
export type Store = StoreInput & { id: string };

export const articleTopicSchema = z.enum(["an-uong", "nguyen-lieu", "vao-bep", "an-toan", "loi-song", "gia-dinh", "suc-khoe"]);
export type ArticleTopic = z.infer<typeof articleTopicSchema>;

export type ArticleSummary = { slug: string; topic: ArticleTopic; title: string; summary: string; image?: string; minutes: number };
export type Article = ArticleSummary & {
  updatedAt: string;
  /** Đoạn văn cách nhau một dòng trống; hỗ trợ "## " tiêu đề, "- " danh sách và **in đậm**. */
  body: string;
  sources: { name: string; url: string }[];
  aiWritten: boolean;
};

export const articleStatusSchema = z.enum(["draft", "published"]);
export type ArticleStatus = z.infer<typeof articleStatusSchema>;

export const articleInputSchema = z.object({
  topic: articleTopicSchema,
  title: z.string().trim().min(10, "Tiêu đề cần ít nhất 10 ký tự.").max(120, "Tiêu đề quá dài."),
  summary: z.string().trim().min(20, "Viết tóm tắt một đến hai câu.").max(300, "Tóm tắt tối đa 300 ký tự."),
  body: z.string().trim().min(1, "Chưa có nội dung.").max(30_000, "Bài quá dài."),
  sources: z
    .array(z.object({ name: z.string().trim().min(2, "Nhập tên nguồn.").max(200), url: z.url({ protocol: /^https?$/, error: "Link nguồn chưa đúng." }).max(500) }))
    .max(10, "Tối đa 10 nguồn."),
  image: z.string().regex(/^\/(?:images|api\/articles\/images)\/[\w./-]+$/, "Ảnh chưa đúng.").optional(),
  status: articleStatusSchema,
});
export type ArticleInput = z.infer<typeof articleInputSchema>;

/** Bài trong trang quản trị. builtIn: có sẵn trong mã. edited: đang dùng bản lưu trong cơ sở dữ liệu. */
export type ManagedArticle = Omit<Article, "minutes"> & { status: ArticleStatus; notes: string[]; issues: string[]; builtIn: boolean; edited: boolean };

export const articleImageUploadSchema = z.object({
  type: z.enum(["image/webp", "image/jpeg", "image/png"]),
  data: z.string().max(1_400_000, "Ảnh quá lớn.").regex(/^[A-Za-z0-9+/]+={0,2}$/, "Ảnh chưa đúng."),
});
export type ArticleImageUpload = z.infer<typeof articleImageUploadSchema>;
export const illustrationRequestSchema = z.object({ description: z.string().trim().min(3, "Mô tả hình muốn vẽ.").max(600) });

export const articleIdeaInputSchema = z.object({
  topic: articleTopicSchema,
  title: z.string().trim().min(10, "Viết rõ hơn, ít nhất 10 ký tự.").max(120, "Tối đa 120 ký tự."),
  searchTerm: z.string().trim().max(80).default(""),
  sourceUrls: z.array(z.url({ protocol: /^https$/, error: "Link nguồn cần bắt đầu bằng https://." }).max(500)).max(3, "Tối đa 3 link nguồn.").default([]),
});
export type ArticleIdeaInput = z.infer<typeof articleIdeaInputSchema>;
export type ArticleIdea = ArticleIdeaInput & { id: string; status: "waiting" | "writing" | "failed"; error: string };
export const articleQueueSettingsSchema = z.object({ automatic: z.boolean() });
/** available: nơi đang chạy có mô hình AI hay không. */
export type ArticleQueue = { ideas: ArticleIdea[]; automatic: boolean; available: boolean };

export const adminSignInSchema = z.object({ email: z.string().trim().min(1, "Nhập email.").max(200), password: z.string().min(1, "Nhập mật khẩu.").max(500) });
export type AdminSignIn = z.infer<typeof adminSignInSchema>;

export type ApiError = { error: { code: string; message: string; fields?: Record<string, string> } };
