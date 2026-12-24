import { expect, test } from "vitest";
import { createTestApp } from "./helpers";

const app = createTestApp();

test("trang sản phẩm có tiêu đề và dữ liệu cho máy tìm kiếm", async () => {
  const response = await app.request("https://shop.test/san-pham/organic-tamari");
  const html = await response.text();
  expect(response.status).toBe(200);
  expect(html).toContain("<title>Nước Tương Genuine Tamari Nhật Bản 500ml | Phục Hồi Sinh Lực</title>");
  expect(html).toContain('"priceCurrency":"VND"');
  expect(html).toContain('<link rel="canonical" href="https://shop.test/san-pham/organic-tamari">');
});

test("trang không tồn tại trả về 404", async () => {
  for (const path of ["/khong-co", "/san-pham/khong-co", "/san-pham/%E0%A4%A"]) expect((await app.request(path)).status).toBe(404);
});

test.each([
  ["/product/organic-tamari/", "/san-pham/organic-tamari"],
  ["/product-category/tra-duong-sinh/", "/san-pham?danh-muc=tra-duong-sinh"],
  ["/product-tag/gan/", "/san-pham"],
  ["/product-tag/dai-loan/", "/san-pham?nhom=dai-loan"],
  ["/product/tinh-chat-mo-tao-kiem-khang-khuan/", "/san-pham/tinh-chat-mo-nhat-ban"],
  ["/shop/", "/san-pham"],
  ["/checkout/", "/dat-hang"],
])("link cũ %s chuyển sang %s", async (from, to) => {
  const response = await app.request(from);
  expect(response.status).toBe(301);
  expect(response.headers.get("location")).toBe(to);
});

test("sitemap có đủ sản phẩm", async () => {
  const xml = await (await app.request("https://shop.test/sitemap.xml")).text();
  expect(xml.match(/<loc>https:\/\/shop\.test\/san-pham\//g)).toHaveLength(42);
});
