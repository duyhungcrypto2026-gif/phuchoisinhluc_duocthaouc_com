import { existsSync } from "node:fs";
import path from "node:path";
import { expect, test } from "vitest";
import { openSqlite } from "../server/platform/node/sqlite-database";

const db = openSqlite(":memory:", path.resolve("migrations"));
const products = await db.all<{ slug: string; name: string; summary: string; description: string; search_text: string; images: string }>("SELECT * FROM products", []);
const tags = await db.all<{ name: string }>("SELECT name FROM tags", []);

const CLAIMS =
  /ung thư|ung bướu|khối u|tiểu đường|đái tháo đường|mỡ máu|viêm|gout|đột quỵ|virus|điều trị|chữa(?! bệnh\.$)|trị bệnh|phòng ngừa|ngăn ngừa|giải độc|thải độc|thanh lọc|kiềm|kháng khuẩn|miễn dịch(?!, đang bệnh)|đề kháng|bổ máu|bổ thận|mát gan|lợi sữa|giảm cân|chống lão hóa|chống oxy hóa|tốt nhất|số một|lương y|chuyên gia/im;
/** Tên bệnh chỉ được xuất hiện trong câu nhắc hỏi bác sĩ. */
const CONDITIONS = /huyết áp|tim mạch|bệnh tim|bệnh thận|tuyến giáp|dạ dày|bệnh/i;

test("mô tả, tên và nhãn sản phẩm không có lời quảng cáo chữa bệnh", () => {
  expect(products).toHaveLength(44);
  for (const { slug, name, summary, description } of products) {
    const text = `${name}\n${summary}\n${description}`;
    expect(text.match(CLAIMS)?.[0], slug).toBeUndefined();
    for (const line of text.split("\n")) if (CONDITIONS.test(line)) expect(line, slug).toMatch(/hỏi bác sĩ|không phải là thuốc/);
  }
  for (const { name } of tags) expect(name).not.toMatch(CLAIMS);
});

test("từ khoá tìm kiếm không gắn sản phẩm với bệnh", () => {
  for (const { slug, search_text } of products) expect(search_text, slug).not.toMatch(/ung thu|tieu duong|huyet ap|tim mach|\bgan\b|tieu hoa|mien dich|khang khuan|kiem/);
});

test("thực phẩm bảo vệ sức khỏe có câu cảnh báo bắt buộc", () => {
  const probiotic = products.find(({ slug }) => slug.includes("probiotic"));
  expect(probiotic?.description).toContain("Thực phẩm này không phải là thuốc và không có tác dụng thay thế thuốc chữa bệnh.");
});

test("nhân hạt mơ sống không được bán", async () => {
  expect(await db.all("SELECT slug FROM products WHERE slug LIKE 'nhan-hat-mo%' AND is_active = 1", [])).toEqual([]);
});

test("mọi ảnh sản phẩm đều có trong thư mục", () => {
  for (const { images } of products)
    for (const image of JSON.parse(images) as string[])
      for (const file of [image, image.replace(".webp", "-400.webp")]) expect(existsSync(path.join("public", file)), file).toBe(true);
});
