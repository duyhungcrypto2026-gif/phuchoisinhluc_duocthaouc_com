import { expect, test } from "vitest";
import { articles } from "../server/modules/articles/infrastructure/content";
import { createTestApp } from "./helpers";

const app = createTestApp();

test("đọc danh sách và một bài viết", async () => {
  const list = (await (await app.request("/api/articles")).json()) as { slug: string }[];
  expect(list).toHaveLength(articles.length);
  const article = (await (await app.request("/api/articles/tra-mu")).json()) as Record<string, unknown>;
  expect(article.title).toContain("Trà Mu");
  expect(article).not.toHaveProperty("legacySlugs");
  expect((await app.request("/api/articles/khong-co")).status).toBe(404);
});

test("trang bài viết có tiêu đề riêng, bài không tồn tại trả về 404", async () => {
  const response = await app.request("https://shop.test/bai-viet/nhan-biet-dot-quy");
  expect(response.status).toBe(200);
  expect(await response.text()).toContain("<title>Nhận biết đột quỵ và việc cần làm ngay | Phục Hồi Sinh Lực</title>");
  expect((await app.request("/bai-viet/khong-co")).status).toBe(404);
});

test("mỗi bài cũ chuyển hướng tới đúng một bài mới", async () => {
  const legacy = articles.flatMap((article) => article.legacySlugs.map((slug) => ({ slug, to: `/bai-viet/${article.slug}` })));
  expect(legacy).toHaveLength(49);
  expect(new Set(legacy.map((item) => item.slug)).size).toBe(49);
  for (const { slug, to } of legacy) {
    for (const from of [`/2017/05/27/${slug}/`, `/${slug}/`]) {
      const response = await app.request(from);
      expect([response.status, response.headers.get("location")]).toEqual([301, to]);
    }
  }
});

// Cụm từ quảng cáo thực phẩm không được dùng. Đây là lưới chặn cơ bản, không thay việc đọc duyệt.
const FORBIDDEN = /thần dược|thần hiệu|đặc trị|chữa dứt|trị dứt|khỏi hẳn|khỏi 100%|cam kết khỏi|tốt nhất|số một|duy nhất|hiệu quả cao/i;

test.each(articles.map((article) => [article.slug, article] as const))("%s có nguồn và không dùng lời quảng cáo bị cấm", (_, article) => {
  const text = `${article.title}\n${article.summary}\n${article.body}`;
  expect(text).not.toMatch(FORBIDDEN);
  expect(text).not.toMatch(/\/san-pham|shopee|0935|0988/i);
  expect(article.sources.length).toBeGreaterThan(0);
  expect(article.body).toMatch(/bác sĩ|đi khám|115/i);
});
