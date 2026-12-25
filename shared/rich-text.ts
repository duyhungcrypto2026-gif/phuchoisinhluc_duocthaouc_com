/**
 * Nội dung bài viết và mô tả sản phẩm.
 * Lưu ở một trong hai dạng: chữ đơn giản ("## " tiêu đề, "- " danh sách, **in đậm**), hoặc JSON của trình soạn thảo.
 * Trang luôn đọc qua toRichDoc nên nơi hiển thị chỉ cần biết một dạng.
 */
export type Align = "left" | "center" | "right" | null;
export type Mark =
  | { type: "bold" | "italic" | "underline" | "strike" }
  | { type: "link"; attrs: { href: string } }
  | { type: "highlight"; attrs?: { color?: string | null } }
  | { type: "textStyle"; attrs?: { color?: string | null; fontSize?: string | null } };

export const INFOGRAPHIC_KINDS = { bars: "Biểu đồ cột ngang", steps: "Các bước", numbers: "Con số nổi bật" } as const;
export type InfographicKind = keyof typeof INFOGRAPHIC_KINDS;
export type InfographicData = { kind: InfographicKind; title: string; unit: string; items: { label: string; value: string }[] };

export type RichNode = {
  type: string;
  attrs?: {
    textAlign?: Align;
    level?: 2 | 3;
    start?: number | null;
    src?: string;
    alt?: string | null;
    title?: string | null;
    /** Nguồn của ảnh lấy từ kho ảnh miễn phí. */
    credit?: { name: string; url: string } | null;
    colspan?: number;
    rowspan?: number;
    data?: InfographicData;
  };
  content?: RichNode[];
  marks?: Mark[];
  text?: string;
};
export type RichDoc = { type: "doc"; content: RichNode[] };

export const TEXT_COLORS = { "#3d5a1f": "Xanh lá", "#b3261e": "Đỏ", "#9a5b00": "Nâu cam", "#1f5f7a": "Xanh dương", "#5b6551": "Xám" } as const;
export const HIGHLIGHT_COLORS = { "#fff0bf": "Vàng nhạt", "#e3eed0": "Xanh nhạt", "#fbdcd3": "Hồng nhạt" } as const;
export const FONT_SIZES = { "0.875em": "Chữ nhỏ", "1.25em": "Chữ lớn", "1.5em": "Chữ rất lớn" } as const;

/** Chỉ nhận link web, email, điện thoại và link trong trang. */
export const isSafeHref = (href: string) => /^(?:https?:\/\/|mailto:|tel:|\/(?!\/)|#)/i.test(href);

const isJson = (value: string) => value.startsWith('{"type":"doc"');

export function toRichDoc(value: string): RichDoc {
  if (!isJson(value)) return { type: "doc", content: parseBlocks(value) };
  try {
    return JSON.parse(value) as RichDoc;
  } catch {
    return { type: "doc", content: [] };
  }
}

const inline = (text: string): RichNode[] =>
  text.split("\n").flatMap((line, row) => [
    ...(row ? [{ type: "hardBreak" }] : []),
    ...line.split(/\*\*(.+?)\*\*/).flatMap((part, index): RichNode[] => (part ? [{ type: "text", text: part, ...(index % 2 ? { marks: [{ type: "bold" as const }] } : {}) }] : [])),
  ]);
const paragraph = (text: string): RichNode => ({ type: "paragraph", content: inline(text) });

const LISTS = [
  { type: "bulletList", marker: /^- / },
  { type: "orderedList", marker: /^\d+[.)] / },
] as const;

/** Đọc dạng chữ đơn giản: các đoạn cách nhau một dòng trống. */
export function parseBlocks(text: string): RichNode[] {
  return text
    .trim()
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean)
    .map((block) => {
      const heading = /^(##|###) (.+)$/.exec(block);
      if (heading) return { type: "heading", attrs: { level: heading[1] === "##" ? 2 : 3 }, content: inline(heading[2]!) };
      const lines = block.split("\n");
      const list = LISTS.find(({ marker }) => lines.every((line) => marker.test(line)));
      if (list) return { type: list.type, content: lines.map((line) => ({ type: "listItem", content: [paragraph(line.replace(list.marker, ""))] })) };
      return paragraph(block);
    });
}

const INLINE_PARENTS = new Set(["paragraph", "heading"]);
export const nodeText = (node: RichNode): string => {
  if (node.type === "text") return node.text ?? "";
  if (node.type === "hardBreak") return "\n";
  if (node.type === "image") return [node.attrs?.alt, node.attrs?.title].filter(Boolean).join("\n");
  const data = node.type === "infographic" ? node.attrs?.data : undefined;
  if (data) return [data.title, ...data.items.map(({ label, value }) => `${label}: ${value} ${data.unit}`.trim())].join("\n");
  return (node.content ?? []).map(nodeText).join(INLINE_PARENTS.has(node.type) ? "" : "\n");
};

/** Phần chữ của nội dung, dùng để đếm chữ, kiểm tra luật và làm mô tả cho máy tìm kiếm. */
export const plainText = (value: string) => nodeText(toRichDoc(value)).trim();

export function walk(nodes: RichNode[], visit: (node: RichNode) => void) {
  for (const node of nodes) {
    visit(node);
    if (node.content) walk(node.content, visit);
  }
}

const isSection = (node: RichNode) => node.type === "heading" && node.attrs?.level !== 3;

/** Đặt ảnh sau đoạn đầu của mục có tiêu đề cho trước. Ảnh lấy từ kho ảnh đã có trong mục đó thì được thay. Không còn mục đó thì đặt ở cuối bài. */
export function placeImage(value: string, inSection: (heading: string) => boolean, image: RichNode): string {
  const { content } = toRichDoc(value);
  const start = content.findIndex((node) => isSection(node) && inSection(nodeText(node)));
  if (start < 0) return JSON.stringify({ type: "doc", content: [...content, image] } satisfies RichDoc);
  const next = content.findIndex((node, index) => index > start && isSection(node));
  const end = next < 0 ? content.length : next;
  const old = content.findIndex((node, index) => index > start && index < end && node.type === "image" && node.attrs?.credit);
  return JSON.stringify({ type: "doc", content: old < 0 ? content.toSpliced(Math.min(start + 2, end), 0, image) : content.with(old, image) } satisfies RichDoc);
}

export function linksOf(value: string): string[] {
  const links: string[] = [];
  walk(toRichDoc(value).content, (node) => node.marks?.forEach((mark) => mark.type === "link" && links.push(mark.attrs.href)));
  return links;
}

/** Số của một cột trong biểu đồ. Chấp nhận cách viết 1.200 và 12,5. */
export const chartValue = (value: string) => {
  const cleaned = value.trim().replace(/\.(?=\d{3}(?:\D|$))/g, "").replace(",", ".");
  return /^\d+(?:\.\d+)?$/.test(cleaned) ? Number(cleaned) : Number.NaN;
};
