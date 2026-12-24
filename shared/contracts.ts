import { z } from "zod";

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

export const productQuerySchema = z.object({
  category: z.string().max(100).optional(),
  tag: z.string().max(100).optional(),
  q: z.string().trim().max(100).optional(),
  featured: z.stringbool().optional(),
  slugs: z
    .string()
    .max(5000)
    .transform((value) => value.split(",").filter(Boolean).slice(0, 50))
    .optional(),
  page: z.coerce.number().int().min(1).max(1000).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(12),
});
export type ProductQuery = z.infer<typeof productQuerySchema>;

export type ProductPage = { items: Product[]; total: number; page: number; pageSize: number };

export const productPatchSchema = z
  .object({ price: z.number().int().min(0).max(1_000_000_000), active: z.boolean(), featured: z.boolean() })
  .partial()
  .refine((patch) => Object.keys(patch).length > 0, "Chưa có thay đổi nào.");
export type ProductPatch = z.infer<typeof productPatchSchema>;

export const customerSchema = z.object({
  name: z.string().trim().min(2, "Nhập họ tên của bạn.").max(100, "Họ tên quá dài."),
  phone: z
    .string()
    .transform((value) => value.replace(/[\s.-]/g, "").replace(/^\+84/, "0"))
    .pipe(z.string().regex(/^0\d{9}$/, "Số điện thoại cần 10 chữ số, bắt đầu bằng 0.")),
  address: z.string().trim().min(8, "Nhập địa chỉ đầy đủ để giao hàng.").max(300, "Địa chỉ quá dài."),
  note: z.string().trim().max(500, "Ghi chú tối đa 500 ký tự.").default(""),
});
export type Customer = z.infer<typeof customerSchema>;

export const MAX_QUANTITY = 99;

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
export type OrderPage = { items: Order[]; total: number; page: number; pageSize: number };

export const ORDER_TRANSITIONS: Record<OrderStatus, readonly OrderStatus[]> = {
  new: ["confirmed", "cancelled"],
  confirmed: ["shipping", "cancelled"],
  shipping: ["done", "cancelled"],
  done: [],
  cancelled: [],
};

export const ARTICLE_TOPICS = {
  "an-uong": "Ăn uống và nghỉ ngơi",
  "nguyen-lieu": "Nguyên liệu và cách chọn mua",
  "suc-khoe": "Kiến thức sức khỏe",
} as const;
export type ArticleTopic = keyof typeof ARTICLE_TOPICS;

export type ArticleSummary = { slug: string; topic: ArticleTopic; title: string; summary: string; image?: string };
export type Article = ArticleSummary & {
  updatedAt: string;
  /** Đoạn văn cách nhau một dòng trống; hỗ trợ "## " tiêu đề, "- " danh sách và **in đậm**. */
  body: string;
  sources: { name: string; url: string }[];
};

export type ApiError = { error: { code: string; message: string; fields?: Record<string, string> } };
