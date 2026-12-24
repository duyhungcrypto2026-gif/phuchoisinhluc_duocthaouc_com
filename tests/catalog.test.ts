import { expect, test } from "vitest";
import type { Category, Product, ProductPage, Tag } from "../shared/contracts";
import { ADMIN_TOKEN, createTestApp, json } from "./helpers";

const app = createTestApp();
const get = async <Result>(path: string) => (await (await app.request(path)).json()) as Result;

test("số sản phẩm của danh mục khớp với kết quả lọc", async () => {
  const categories = await get<Category[]>("/api/categories");
  expect(categories).toHaveLength(6);
  for (const category of categories) expect((await get<ProductPage>(`/api/products?category=${category.slug}`)).total).toBe(category.productCount);
});

test("tìm được sản phẩm khi gõ không dấu", async () => {
  const withMarks = await get<ProductPage>(`/api/products?q=${encodeURIComponent("Nước Tương")}`);
  const plain = await get<ProductPage>("/api/products?q=nuoc%20tuong");
  expect(plain.total).toBeGreaterThan(0);
  expect(plain).toEqual(withMarks);
  expect((await get<ProductPage>("/api/products?q=_")).total).toBe(0);
});

test("phân trang không lặp và không thiếu sản phẩm", async () => {
  const seen = new Set<string>();
  let total = 0;
  for (let page = 1; page <= 10; page += 1) {
    const result = await get<ProductPage>(`/api/products?page=${page}&pageSize=10`);
    total = result.total;
    result.items.forEach((product) => seen.add(product.slug));
  }
  expect(seen.size).toBe(total);
});

test("mỗi nhãn đang hiện đều có sản phẩm", async () => {
  for (const tag of await get<Tag[]>("/api/tags")) expect((await get<ProductPage>(`/api/products?tag=${tag.slug}`)).total).toBeGreaterThan(0);
});

test("ẩn sản phẩm khỏi cửa hàng nhưng vẫn thấy trong quản trị", async () => {
  const own = createTestApp();
  const headers = { Authorization: `Bearer ${ADMIN_TOKEN}` };
  const updated = await own.request("/api/admin/products/organic-tamari", json({ active: false, price: 1000 }, headers, "PATCH"));
  expect(((await updated.json()) as Product).price).toBe(1000);
  expect((await own.request("/api/products/organic-tamari")).status).toBe(404);
  const list = (await (await own.request("/api/admin/products?slugs=organic-tamari", { headers })).json()) as ProductPage;
  expect(list.items[0]?.active).toBe(false);
});

test("sắp xếp theo giá", async () => {
  const prices = (await get<ProductPage>("/api/products?sort=price-asc&pageSize=50")).items.map((item) => item.price);
  expect(prices).toEqual([...prices].sort((a, b) => a - b));
});

test("gợi ý sản phẩm cùng danh mục, không gồm chính nó và hàng đang ẩn", async () => {
  const product = await get<Product>("/api/products/organic-tamari");
  const related = await get<ProductPage["items"]>("/api/products/organic-tamari/related");
  expect(related).toHaveLength(4);
  for (const item of related) expect([item.categorySlug, item.active, item.slug === product.slug]).toEqual([product.categorySlug, true, false]);
});

test("từ chối tham số sai", async () => {
  expect((await app.request("/api/products?page=0")).status).toBe(400);
  expect((await app.request("/api/products/khong-co")).status).toBe(404);
  expect((await app.request("/api/khong-co")).status).toBe(404);
});
