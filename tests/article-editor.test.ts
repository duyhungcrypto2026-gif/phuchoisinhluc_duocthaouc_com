import { expect, test } from "vitest";
import type { ArticleInput, ManagedArticle } from "../shared/contracts";
import { adminHeaders, createTestApp, json } from "./helpers";

const body = `${"Ăn đủ rau mỗi ngày giúp bữa cơm cân bằng hơn. ".repeat(20)}\n\n## Khi nào cần hỏi bác sĩ\n\nHãy đi khám nếu đau bụng kéo dài.`;
const input = (overrides: Partial<ArticleInput> = {}): ArticleInput => ({
  topic: "an-uong",
  title: "Ăn rau mỗi ngày cho cả nhà",
  summary: "Vài cách đơn giản để có thêm rau trong bữa cơm.",
  body,
  sources: [{ name: "Tổ chức Y tế Thế giới", url: "https://www.who.int/" }],
  status: "draft",
  ...overrides,
});
const send = (app: ReturnType<typeof createTestApp>, path: string, method: string, data?: unknown) =>
  app.request(`/api/admin${path}`, data === undefined ? { method, headers: adminHeaders } : json(data, adminHeaders, method));
const publicPage = (app: ReturnType<typeof createTestApp>, slug: string) => app.request(`/api/articles/${slug}`);

test("bài nháp chỉ hiện với khách sau khi đăng, và biến mất khi ẩn hoặc xoá", async () => {
  const app = createTestApp();
  const created = await send(app, "/articles", "POST", input());
  expect(created.status).toBe(201);
  const { slug } = (await created.json()) as ManagedArticle;
  expect(slug).toBe("an-rau-moi-ngay-cho-ca-nha");
  expect((await publicPage(app, slug)).status).toBe(404);
  expect(await (await app.request("/sitemap.xml")).text()).not.toContain(slug);

  expect((await send(app, `/articles/${slug}`, "PUT", input({ status: "published" }))).status).toBe(200);
  expect((await publicPage(app, slug)).status).toBe(200);
  expect((await app.request(`/bai-viet/${slug}`)).status).toBe(200);
  expect(await (await app.request("/sitemap.xml")).text()).toContain(slug);

  await send(app, `/articles/${slug}`, "PUT", input());
  expect((await publicPage(app, slug)).status).toBe(404);
  expect((await send(app, `/articles/${slug}`, "DELETE")).status).toBe(204);
  expect((await send(app, `/articles/${slug}`, "PUT", input())).status).toBe(404);
});

test("hai bài trùng tiêu đề có đường dẫn khác nhau", async () => {
  const app = createTestApp();
  await send(app, "/articles", "POST", input());
  expect(((await (await send(app, "/articles", "POST", input())).json()) as ManagedArticle).slug).toBe("an-rau-moi-ngay-cho-ca-nha-2");
});

test("sửa bài có sẵn rồi trở về bài gốc", async () => {
  const app = createTestApp();
  const original = await (await publicPage(app, "tra-mu")).json();
  await send(app, "/articles/tra-mu", "PUT", input({ title: "Tiêu đề đã sửa", status: "published" }));
  expect(await (await publicPage(app, "tra-mu")).json()).toMatchObject({ title: "Tiêu đề đã sửa" });
  expect((await send(app, "/articles/tra-mu", "DELETE")).status).toBe(204);
  expect(await (await publicPage(app, "tra-mu")).json()).toEqual(original);
});

test.each([
  ["thiếu nguồn", { sources: [] }, "nguồn"],
  ["lời quảng cáo", { summary: "Đây là món đặc trị mọi chứng bệnh trong nhà." }, "đặc trị"],
  ["khuyên ngừng thuốc", { body: `${body} Bạn có thể ngừng thuốc.` }, "ngừng thuốc"],
  ["dẫn tới sản phẩm", { body: `${body} Xem /san-pham/tra-mu.` }, "sản phẩm"],
  ["quá ngắn", { body: "Hỏi bác sĩ khi cần." }, "quá ngắn"],
])("không cho đăng bài %s, nhưng vẫn lưu nháp được", async (_, change, reason) => {
  const app = createTestApp();
  const response = await send(app, "/articles", "POST", input({ ...change, status: "published" }));
  expect(response.status).toBe(400);
  expect(await response.text()).toContain(reason);
  const draft = (await (await send(app, "/articles", "POST", input(change))).json()) as ManagedArticle;
  expect(draft.issues.join(" ")).toContain(reason);
});

test("từ chối link nguồn và đường dẫn ảnh nguy hiểm", async () => {
  const app = createTestApp();
  expect((await send(app, "/articles", "POST", input({ sources: [{ name: "Xấu", url: "javascript:alert(1)" }] }))).status).toBe(400);
  expect((await send(app, "/articles", "POST", input({ image: "https://example.com/a.png" }))).status).toBe(400);
});

test("tải ảnh lên rồi xem lại đúng ảnh đó", async () => {
  const app = createTestApp();
  const data = Buffer.from("anh thu nghiem").toString("base64");
  const { image } = (await (await send(app, "/article-images", "POST", { type: "image/webp", data })).json()) as { image: string };
  const response = await app.request(image);
  expect(response.headers.get("content-type")).toBe("image/webp");
  expect(await response.text()).toBe("anh thu nghiem");
  expect((await send(app, "/article-images", "POST", { type: "image/svg+xml", data })).status).toBe(400);
  expect((await send(app, "/article-images", "POST", { type: "image/webp", data: "A".repeat(1_600_000) })).status).toBe(400);
});
