import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { plainText, toRichDoc, type RichNode } from "../shared/rich-text";
import { richTextSchema } from "../shared/rich-text-schema";
import { RichText } from "../src/shared/ui/RichText";

const doc = (...content: unknown[]) => JSON.stringify({ type: "doc", content });
const text = (value: string, ...marks: unknown[]) => ({ type: "text", text: value, ...(marks.length ? { marks } : {}) });
const paragraph = (...content: unknown[]) => ({ type: "paragraph", content });
const render = (value: string) => renderToStaticMarkup(createElement(RichText, { text: value }));

test("bài cũ dạng chữ đơn giản vẫn hiện như trước", () => {
  const html = render("Mở **bài**\n\n## Mục một\n\n- a\n- b\n\n1. x\n2. y");
  expect(html).toContain("<strong>bài</strong>");
  expect(html).toMatch(/<h2 id="muc-mot"[^>]*>Mục một<\/h2><ul[^>]*><li[^>]*><p>a<\/p>/);
  expect(html).toMatch(/<ol[^>]*><li[^>]*><p>x/);
});

test("hiện đủ định dạng của trình soạn thảo", () => {
  const cell = (type: string, value: string) => ({ type, attrs: { colspan: 1, rowspan: 1 }, content: [paragraph(text(value))] });
  const value = richTextSchema.parse(
    doc(
      { type: "paragraph", attrs: { textAlign: "center" }, content: [text("đỏ", { type: "textStyle", attrs: { color: "#b3261e", fontSize: "1.25em" } }), text("link", { type: "link", attrs: { href: "https://www.who.int/" } })] },
      { type: "table", content: [{ type: "tableRow", content: [cell("tableHeader", "Món"), cell("tableCell", "Cơm")] }] },
      { type: "image", attrs: { src: "/api/media/ai-1", alt: "Trà", title: "Trà" } },
      { type: "infographic", attrs: { data: { kind: "bars", title: "Chất xơ", unit: "gam", items: [{ label: "Đậu", value: "12,5" }, { label: "Gạo", value: "2" }] } } },
    ),
  );
  const html = render(value);
  for (const part of ["text-align:center", "color:#b3261e", 'href="https://www.who.int/"', "<th", "Ảnh minh hoạ do AI tạo", "12,5 gam", "width:16%"]) expect(html).toContain(part);
  expect(plainText(value)).toContain("Đậu: 12,5 gam");
});

test("bỏ link nguy hiểm, màu lạ, thuộc tính lạ; từ chối loại nội dung lạ và ảnh ngoài", () => {
  for (const href of ["javascript:alert(1)", "//evil.example", "data:text/html,x"]) {
    const value = doc(paragraph(text("a", { type: "link", attrs: { href } })));
    expect(richTextSchema.safeParse(value).success, href).toBe(false);
    expect(render(value)).not.toContain("<a");
  }
  const cleaned = richTextSchema.parse(doc({ ...paragraph(text("a", { type: "textStyle", attrs: { color: "url(https://evil.example)" } })), onclick: "x" }));
  expect(cleaned).not.toMatch(/evil|onclick/);
  expect(richTextSchema.safeParse(doc({ type: "iframe" })).success).toBe(false);
  expect(richTextSchema.safeParse(doc({ type: "image", attrs: { src: "https://evil.example/a.png" } })).success).toBe(false);
  expect(render(doc(paragraph(text("<script>x</script>"))))).not.toContain("<script>");
});

test("biểu đồ cột cần số thật", () => {
  const chart = (value: string) => doc({ type: "infographic", attrs: { data: { kind: "bars", title: "Thử số", unit: "", items: [{ label: "a", value }, { label: "b", value: "1" }] } } });
  expect(richTextSchema.safeParse(chart("nhiều")).success).toBe(false);
  expect(richTextSchema.safeParse(chart("1.200")).success).toBe(true);
});

test("nội dung hỏng không làm trang lỗi", () => {
  expect(toRichDoc('{"type":"doc"').content satisfies RichNode[]).toEqual([]);
});
