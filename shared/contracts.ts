import { DEFAULT_REDRAW, MAX_QUANTITY } from "./constants";
import { imageCreditSchema, imagePathSchema, richTextSchema } from "./rich-text-schema";
import { z } from "./zod";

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

export const productInputSchema = z.object({
  name: z.string().trim().min(3, "Nhập tên sản phẩm.").max(200, "Tên quá dài."),
  categorySlug: z.string().max(100).nullable(),
  tagSlugs: z.array(z.string().max(100)).max(20),
  images: z.array(imagePathSchema).max(10, "Tối đa 10 ảnh."),
  summary: z.string().trim().max(600, "Tóm tắt tối đa 600 ký tự."),
  description: richTextSchema,
  price: z.number().int().min(0).max(1_000_000_000),
  active: z.boolean(),
  featured: z.boolean(),
});
export type ProductInput = z.infer<typeof productInputSchema>;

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

/** Tác giả và trang gốc của ảnh lấy từ kho ảnh miễn phí. */
export type ImageCredit = z.infer<typeof imageCreditSchema>;
export type ArticleSummary = { slug: string; topic: ArticleTopic; title: string; summary: string; image?: string; minutes: number };
export type Article = ArticleSummary & {
  updatedAt: string;
  /** Xem shared/rich-text.ts. */
  body: string;
  sources: { name: string; url: string }[];
  aiWritten: boolean;
  imageCredit?: ImageCredit;
};

export const articleStatusSchema = z.enum(["draft", "published"]);
export type ArticleStatus = z.infer<typeof articleStatusSchema>;

export const articleInputSchema = z.object({
  topic: articleTopicSchema,
  title: z.string().trim().min(10, "Tiêu đề cần ít nhất 10 ký tự.").max(120, "Tiêu đề quá dài."),
  summary: z.string().trim().min(20, "Viết tóm tắt một đến hai câu.").max(300, "Tóm tắt tối đa 300 ký tự."),
  body: richTextSchema.pipe(z.string().min(1, "Chưa có nội dung.")),
  sources: z
    .array(z.object({ name: z.string().trim().min(2, "Nhập tên nguồn.").max(200), url: z.url({ protocol: /^https?$/, error: "Link nguồn chưa đúng." }).max(500) }))
    .max(10, "Tối đa 10 nguồn."),
  image: imagePathSchema.optional(),
  imageCredit: imageCreditSchema.optional(),
  status: articleStatusSchema,
});
export type ArticleInput = z.infer<typeof articleInputSchema>;

/** Bài trong trang quản trị. builtIn: có sẵn trong mã. edited: đang dùng bản lưu trong cơ sở dữ liệu. */
export type ManagedArticle = Omit<Article, "minutes"> & { status: ArticleStatus; notes: string[]; issues: string[]; builtIn: boolean; edited: boolean };

/** auto: trang tự chọn theo nguyên liệu trong bài. manual: người quản trị chọn. off: không gợi ý. */
export const productPicksSchema = z.object({ mode: z.enum(["auto", "manual", "off"]), slugs: z.array(z.string().max(200)).max(3, "Tối đa 3 sản phẩm.") });
export type ProductPicks = z.infer<typeof productPicksSchema>;
/** position: thẻ của sản phẩm đầu tiên đứng trước khối thứ mấy trong thân bài. null thì chỉ có danh sách cuối bài. */
export type ArticleProducts = { items: PublicProductSummary[]; position: number | null };
/** blocked: lý do bài không được kèm sản phẩm. automatic: những sản phẩm trang sẽ tự chọn. options: những sản phẩm được phép chọn. */
export type ManagedProductPicks = ProductPicks & { blocked: string | null; automatic: string[]; options: { slug: string; name: string }[] };
export type ContactClicks = { days: number; items: { article: string; product: string; count: number }[] };

export const imageUploadSchema = z.object({
  type: z.enum(["image/webp", "image/jpeg", "image/png"]),
  data: z.string().min(1).max(1_400_000, "Ảnh quá lớn.").regex(/^[A-Za-z0-9+/]+={0,2}$/, "Ảnh chưa đúng."),
});
export type ImageUpload = z.infer<typeof imageUploadSchema>;
export const imageLinkSchema = z.object({ url: z.url({ protocol: /^https$/, error: "Link ảnh cần bắt đầu bằng https://." }).max(2000) });
export const illustrationRequestSchema = z.object({ description: z.string().trim().min(3, "Mô tả hình muốn vẽ.").max(600) });

export const articleIdeaInputSchema = z.object({
  topic: articleTopicSchema,
  title: z.string().trim().min(10, "Viết rõ hơn, ít nhất 10 ký tự.").max(120, "Tối đa 120 ký tự."),
  searchTerm: z.string().trim().max(80).default(""),
  sourceUrls: z.array(z.url({ protocol: /^https$/, error: "Link nguồn cần bắt đầu bằng https://." }).max(500)).max(3, "Tối đa 3 link nguồn.").default([]),
});
export type ArticleIdeaInput = z.infer<typeof articleIdeaInputSchema>;
export type ArticleIdea = ArticleIdeaInput & { id: string; status: "waiting" | "writing" | "failed"; error: string };

/** manual: chờ người duyệt. auto: tự đăng khi bài đạt mọi kiểm tra tự động. */
export const publishModeSchema = z.enum(["manual", "auto"]);
export const writingSettingsSchema = z.object({
  automatic: z.boolean(),
  /** Số bài tối đa trong mỗi lần chạy theo lịch. */
  articlesPerRun: z.number().int().min(1).max(3),
  publishMode: publishModeSchema,
  /** Tính cả ảnh đầu bài. 0 là không tạo ảnh. */
  imagesPerArticle: z.number().int().min(0).max(5),
  chartsPerArticle: z.number().int().min(0).max(3),
});
export type WritingSettings = z.infer<typeof writingSettingsSchema>;
/** available: đã có mô hình AI để viết hay chưa. */
export type ArticleQueue = { ideas: ArticleIdea[]; settings: WritingSettings; available: boolean };

export const aiProviderSchema = z.enum(["cloudflare", "anthropic", "openai", "google"]);
export type AiProviderId = z.infer<typeof aiProviderSchema>;
export const aiTaskSchema = z.enum(["write", "draw", "redraw"]);
export type AiTask = z.infer<typeof aiTaskSchema>;
const aiChoiceSchema = z.object({ provider: aiProviderSchema, model: z.string().trim().min(2, "Nhập tên model.").max(150).regex(/^[\w@./:-]+$/, "Tên model chưa đúng.") });
export type AiChoice = z.infer<typeof aiChoiceSchema>;
export const aiChoicesSchema = z.object({ write: aiChoiceSchema, draw: aiChoiceSchema, /** Lựa chọn lưu trước đây chưa có phần này. */ redraw: aiChoiceSchema.default(DEFAULT_REDRAW) });
export type AiChoices = z.infer<typeof aiChoicesSchema>;
export const aiKeySchema = z.object({ key: z.string().trim().min(10, "Khoá API quá ngắn.").max(500).regex(/^[\x21-\x7e]+$/, "Khoá API có ký tự lạ.") });
/** keyEnding: bốn ký tự cuối của khoá, để nhận ra khoá nào đang dùng. Khoá đầy đủ không bao giờ được gửi về trình duyệt. */
export type AiProviderStatus = { id: AiProviderId; ready: boolean; keyEnding: string | null };
export type AiSettings = { choices: AiChoices; providers: AiProviderStatus[] };
export type AiModel = { id: string; name: string };
export type AiTestResult = { text?: string; image?: string };

export const photoProviderSchema = z.enum(["pexels", "pixabay"]);
export type PhotoProviderId = z.infer<typeof photoProviderSchema>;
/** folderName: thư mục Drive đang nối. waiting: đã tạo đoạn mã, chờ dán link. */
export type PhotoSettings = { providers: { id: PhotoProviderId; ready: boolean; keyEnding: string | null }[]; drive: { folderName: string | null; waiting: boolean } };
export const driveFolderSchema = z.object({ folder: z.string().trim().min(1, "Dán link thư mục.").max(500) });
export const driveScriptUrlSchema = z.object({ url: z.string().trim().regex(/^https:\/\/script\.google\.com\/(?:a\/)?macros\/[\w./-]+\/exec$/, "Link chưa đúng, cần có dạng https://script.google.com/macros/s/.../exec.").max(500) });
export const photoSearchSchema = z.object({ slot: z.string().max(200).optional(), query: z.string().trim().max(100, "Từ khoá tối đa 100 ký tự.").optional() });
export type PhotoSearch = z.infer<typeof photoSearchSchema>;
/** redesign: đường dẫn bản AI vẽ lại, nếu đã có. */
export type ArticlePhoto = { id: string; provider: PhotoProviderId; author: string; pageUrl: string; preview: string; redesign: string | null; inDrive: boolean };
export type ArticlePhotoSlot = { key: string; label: string; query: string; photos: ArticlePhoto[] };
/** redrawSize: cạnh dài nhất của ảnh gửi cho AI thiết kế lại. 0 là chưa có AI. */
export type ArticlePhotos = { ready: boolean; driveFolder: string | null; redrawSize: number; slots: ArticlePhotoSlot[] };

export const adminSignInSchema = z.object({ email: z.string().trim().min(1, "Nhập email.").max(200), password: z.string().min(1, "Nhập mật khẩu.").max(500) });
export type AdminSignIn = z.infer<typeof adminSignInSchema>;

export type ApiError = { error: { code: string; message: string; fields?: Record<string, string> } };
