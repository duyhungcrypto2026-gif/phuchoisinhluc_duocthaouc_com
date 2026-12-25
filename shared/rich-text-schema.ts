import { chartValue, FONT_SIZES, HIGHLIGHT_COLORS, INFOGRAPHIC_KINDS, isSafeHref, TEXT_COLORS, type InfographicKind, type RichNode } from "./rich-text";
import { z } from "./zod";

const MAX_LENGTH = 200_000;
export const imagePathSchema = z.string().regex(/^\/(?:images|api\/media|api\/articles\/images)\/[\w./-]+$/, "Ảnh chưa đúng.");

export const imageCreditSchema = z.object({ name: z.string().trim().min(1).max(150), url: z.url({ protocol: /^https$/ }).max(500) });

const keysOf = <Key extends string>(record: Record<Key, string>) => Object.keys(record) as [Key, ...Key[]];
/** Màu hoặc cỡ chữ ngoài bảng (thường do dán từ nơi khác) thì bỏ, không báo lỗi. */
const oneOf = <Key extends string>(record: Record<Key, string>) => z.enum(keysOf(record)).nullish().catch(null);

const mark = z.discriminatedUnion("type", [
  z.object({ type: z.enum(["bold", "italic", "underline", "strike"]) }),
  z.object({ type: z.literal("link"), attrs: z.object({ href: z.string().max(1000).refine(isSafeHref, "Link chưa đúng.") }) }),
  z.object({ type: z.literal("highlight"), attrs: z.object({ color: oneOf(HIGHLIGHT_COLORS) }).optional() }),
  z.object({ type: z.literal("textStyle"), attrs: z.object({ color: oneOf(TEXT_COLORS), fontSize: oneOf(FONT_SIZES) }).optional() }),
]);
const marks = z.array(mark).max(8).optional();
const align = z.enum(["left", "center", "right"]).nullish().catch(null);
const caption = z.string().max(300).nullish();

export const infographicSchema = z
  .object({
    kind: z.enum(keysOf<InfographicKind>(INFOGRAPHIC_KINDS)),
    title: z.string().trim().min(3, "Nhập tiêu đề biểu đồ.").max(120),
    unit: z.string().trim().max(30).default(""),
    items: z.array(z.object({ label: z.string().trim().min(1, "Nhập đủ tên các mục.").max(120), value: z.string().trim().max(200) })).min(2, "Cần ít nhất 2 mục.").max(10, "Tối đa 10 mục."),
  })
  .refine(({ kind, items }) => kind !== "bars" || (items.every((item) => !Number.isNaN(chartValue(item.value))) && items.some((item) => chartValue(item.value) > 0)), "Biểu đồ cột chỉ nhận số, ví dụ 12 hoặc 12,5.");

const text = z.object({ type: z.literal("text"), text: z.string().min(1), marks });
const hardBreak = z.object({ type: z.literal("hardBreak") });
const inline = z.array(z.discriminatedUnion("type", [text, hardBreak])).optional();
const paragraph = z.object({ type: z.literal("paragraph"), attrs: z.object({ textAlign: align }).optional(), content: inline });
const heading = z.object({ type: z.literal("heading"), attrs: z.object({ level: z.union([z.literal(2), z.literal(3)]), textAlign: align }), content: inline });
const blocks: z.ZodType<RichNode[]> = z.lazy(() => z.array(block));
const listItem = z.object({ type: z.literal("listItem"), content: blocks });
const span = z.number().int().min(1).max(20).default(1);
const cell = z.object({ type: z.enum(["tableCell", "tableHeader"]), attrs: z.object({ colspan: span, rowspan: span }).optional(), content: blocks });

const block: z.ZodType<RichNode> = z.lazy(() =>
  z.discriminatedUnion("type", [
    paragraph,
    heading,
    z.object({ type: z.literal("bulletList"), content: z.array(listItem) }),
    z.object({ type: z.literal("orderedList"), attrs: z.object({ start: z.number().int().min(0).max(9999).nullish() }).optional(), content: z.array(listItem) }),
    z.object({ type: z.literal("blockquote"), content: blocks }),
    z.object({ type: z.literal("horizontalRule") }),
    z.object({ type: z.literal("image"), attrs: z.object({ src: imagePathSchema, alt: caption, title: caption, credit: imageCreditSchema.nullish().catch(null) }) }),
    z.object({ type: z.literal("table"), content: z.array(z.object({ type: z.literal("tableRow"), content: z.array(cell) })) }),
    z.object({ type: z.literal("infographic"), attrs: z.object({ data: infographicSchema }) }),
  ]),
) as z.ZodType<RichNode>;

export const richDocSchema = z.object({ type: z.literal("doc"), content: z.array(block) });

/** Nhận chữ đơn giản hoặc JSON của trình soạn thảo. JSON được kiểm tra và bỏ mọi thứ ngoài danh sách cho phép. */
export const richTextSchema = z
  .string()
  .trim()
  .max(MAX_LENGTH, "Nội dung quá dài.")
  .transform((value, context) => {
    if (!value.startsWith("{")) return value;
    let doc: unknown;
    try {
      doc = JSON.parse(value);
    } catch {
      context.addIssue("Nội dung chưa đúng định dạng.");
      return z.NEVER;
    }
    const result = richDocSchema.safeParse(doc);
    if (result.success) return JSON.stringify(result.data);
    const { message } = result.error.issues[0]!;
    context.addIssue(/^[A-Z][a-z]+ (?:input|expected)/.test(message) ? "Nội dung có phần trang chưa hiển thị được. Hãy xoá phần đó rồi lưu lại." : message);
    return z.NEVER;
  });
