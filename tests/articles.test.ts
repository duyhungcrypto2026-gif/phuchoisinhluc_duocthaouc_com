import { existsSync } from "node:fs";
import { expect, test } from "vitest";
import { findIssues } from "../server/modules/articles/domain/content-rules";
import { articles } from "../server/modules/articles/infrastructure/content";
import { articleTopicSchema } from "../shared/contracts";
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

test("mọi chủ đề đều có bài, slug không trùng", () => {
  expect(new Set(articles.map((article) => article.slug)).size).toBe(articles.length);
  expect(new Set(articles.map((article) => article.topic))).toEqual(new Set(articleTopicSchema.options));
});

test.each(articles.map((article) => [article.slug, article] as const))("%s đạt luật nội dung và có hình minh hoạ riêng", (slug, article) => {
  expect(findIssues(article)).toEqual([]);
  expect(article.image).toBe(`/images/articles/${slug}.webp`);
  expect(existsSync(`public${article.image}`) && existsSync(`public/images/articles/${slug}-600.webp`)).toBe(true);
});
