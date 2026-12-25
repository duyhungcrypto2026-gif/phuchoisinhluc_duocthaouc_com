import { expect, test } from "vitest";
import type { Product, ProductInput, ProductPage } from "../shared/contracts";
import { adminHeaders, createTestApp, json } from "./helpers";

type App = ReturnType<typeof createTestApp>;
const input = (overrides: Partial<ProductInput> = {}): ProductInput => ({
  name: "Gạo Lứt Thử Nghiệm",
  categorySlug: null,
  tagSlugs: [],
  images: ["/api/media/anh-1"],
  summary: "Gạo thử.",
  description: "Mô tả thử.",
  price: 0,
  active: true,
  featured: false,
  ...overrides,
});
const send = (app: App, route: string, method: string, data?: unknown) => app.request(`/api/admin${route}`, data === undefined ? { method, headers: adminHeaders } : json(data, adminHeaders, method));
const add = async (app: App, overrides?: Partial<ProductInput>) => (await (await send(app, "/products", "POST", input(overrides))).json()) as Product;
const options = async (app: App) => (await (await send(app, "/product-options", "GET")).json()) as { categories: { slug: string }[]; tags: { slug: string }[] };

test("thêm, sửa rồi xoá một sản phẩm", async () => {
  const app = createTestApp({}, { shop: false });
  const { categories, tags } = await options(app);
  const { slug } = await add(app, { categorySlug: categories[0]!.slug, tagSlugs: [tags[0]!.slug] });
  expect(slug).toBe("gao-lut-thu-nghiem");
  expect(await (await app.request(`/san-pham/${slug}`)).text()).toContain('href="/api/media/anh-1"');
  const search = async (q: string) => ((await (await app.request(`/api/products?q=${q}`)).json()) as ProductPage).total;
  expect(await search("lut%20thu")).toBe(1);

  const changed = await send(app, `/products/${slug}`, "PUT", input({ name: "Gạo Nếp Đổi Tên", images: [] }));
  expect((await changed.json()) as Product).toMatchObject({ slug, name: "Gạo Nếp Đổi Tên", images: [], tagSlugs: [], categorySlug: null });
  expect([await search("lut%20thu"), await search("nep%20doi")]).toEqual([0, 1]);

  await send(app, `/products/${slug}`, "PUT", input({ active: false }));
  expect((await app.request(`/api/products/${slug}`)).status).toBe(404);
  expect((await send(app, `/products/${slug}`, "GET")).status).toBe(200);

  expect((await send(app, `/products/${slug}`, "DELETE")).status).toBe(204);
  expect((await send(app, `/products/${slug}`, "GET")).status).toBe(404);
  expect((await send(app, `/products/${slug}`, "PUT", input())).status).toBe(404);
});

test("xoá được sản phẩm có sẵn đang gắn nhãn", async () => {
  const app = createTestApp();
  expect((await send(app, "/products/organic-tamari", "DELETE")).status).toBe(204);
  expect((await app.request("/api/products/organic-tamari")).status).toBe(404);
});

test("hai sản phẩm trùng tên có đường dẫn khác nhau", async () => {
  const app = createTestApp();
  await add(app);
  expect((await add(app)).slug).toBe("gao-lut-thu-nghiem-2");
});

test("từ chối dữ liệu sai và người chưa đăng nhập", async () => {
  const app = createTestApp();
  for (const change of [{ name: "" }, { categorySlug: "khong-co" }, { tagSlugs: ["khong-co"] }, { images: ["https://example.com/a.png"] }, { description: '{"type":"doc","content":[{"type":"script"}]}' }])
    expect((await send(app, "/products", "POST", { ...input(), ...change })).status, JSON.stringify(change)).toBe(400);
  expect((await app.request("/api/admin/products", json(input()))).status).toBe(401);
});
