import { expect, test } from "vitest";
import { ADMIN_TOKEN, createTestApp, json, orderInput } from "./helpers";

const app = createTestApp({}, { shop: false });
const text = async (path: string) => (await app.request(`https://shop.test${path}`)).text();

test("khi không bán trực tiếp, giá không xuất hiện ở bất kỳ đâu khách đọc được", async () => {
  for (const path of ["/", "/san-pham", "/san-pham?danh-muc=tra-duong-sinh", "/san-pham/organic-tamari", "/api/products?pageSize=50", "/api/products/organic-tamari", "/api/products/organic-tamari/related"]) {
    const body = await text(path);
    expect(body).toContain("slug");
    expect(body).not.toMatch(/"price|compareAtPrice|priceCurrency|250000/);
  }
});

test("sắp xếp theo giá không còn tác dụng, để không lộ thứ tự giá", async () => {
  expect(await text("/api/products?sort=price-asc")).toBe(await text("/api/products"));
});

test("không nhận đơn, các trang mua hàng chuyển về danh sách nơi bán", async () => {
  expect((await app.request("/api/orders", json(orderInput()))).status).toBe(404);
  for (const path of ["/gio-hang", "/dat-hang", "/dat-hang/hoan-tat", "/tra-cuu-don", "/huong-dan-mua-hang"]) {
    const response = await app.request(path);
    expect([response.status, response.headers.get("location")]).toEqual([302, "/lien-he"]);
  }
  expect(await text("/sitemap.xml")).not.toContain("huong-dan-mua-hang");
});

test("quản trị vẫn xem được đơn cũ và giá", async () => {
  const headers = { Authorization: `Bearer ${ADMIN_TOKEN}` };
  expect((await app.request("/api/admin/orders", { headers })).status).toBe(200);
  expect(await (await app.request("/api/admin/products?slugs=organic-tamari", { headers })).text()).toContain('"price":250000');
});
