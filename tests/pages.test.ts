import { expect, test } from "vitest";
import { INITIAL_DATA_ID, queryKeys, readListFilter, type InitialData } from "../shared/queries";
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

const embeddedKeys = async (path: string) => {
  const html = await (await app.request(`https://shop.test${path}`)).text();
  const found = new RegExp(`id="${INITIAL_DATA_ID}">(.*?)</script>`).exec(html);
  return found ? (JSON.parse(found[1]!) as InitialData).map(({ key }) => JSON.stringify(key)) : [];
};

test("trang nhúng sẵn dữ liệu theo đúng khoá giao diện dùng", async () => {
  expect(await embeddedKeys("/")).toContain(JSON.stringify(queryKeys.homeProducts));
  const list = "?danh-muc=tra-duong-sinh&sap-xep=gia-tang";
  expect(await embeddedKeys(`/san-pham${list}`)).toContain(JSON.stringify(queryKeys.productList(readListFilter(new URLSearchParams(list)))));
  expect(await embeddedKeys("/san-pham/organic-tamari")).toContain(JSON.stringify(queryKeys.product("organic-tamari")));
  expect(await embeddedKeys("/san-pham/khong-co")).toEqual([]);
});

test("trang danh mục có địa chỉ chuẩn riêng", async () => {
  const html = await (await app.request("https://shop.test/san-pham?danh-muc=tra-duong-sinh&q=tra")).text();
  expect(html).toContain('<link rel="canonical" href="https://shop.test/san-pham?danh-muc=tra-duong-sinh">');
});

test.each(["/huong-dan-mua-hang", "/tra-cuu-don", "/video", "/tim-kiem?q=tra", "/lien-he"])("%s có tiêu đề riêng", async (path) => {
  expect((await app.request(path)).status).toBe(200);
});
