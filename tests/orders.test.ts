import { expect, test } from "vitest";
import type { ApiError, OrderPage, OrderReceipt } from "../shared/contracts";
import { ADMIN_TOKEN, createTestApp, json, orderInput } from "./helpers";

const auth = { Authorization: `Bearer ${ADMIN_TOKEN}` };
const errorOf = async (response: Response) => ((await response.json()) as ApiError).error;

test("đặt hàng, gửi lại không tạo đơn thứ hai, rồi xử lý đơn", async () => {
  const app = createTestApp();
  const input = orderInput();
  const first = await app.request("/api/orders", json(input));
  expect(first.status).toBe(201);
  const receipt = (await first.json()) as OrderReceipt;
  expect(receipt.total).toBe(500_000);
  expect(await (await app.request("/api/orders", json(input))).json()).toEqual(receipt);

  const list = (await (await app.request("/api/admin/orders", { headers: auth })).json()) as OrderPage;
  expect(list.total).toBe(1);
  expect(list.items[0]?.customer.phone).toBe("0912345678");
  const change = (status: string) => app.request(`/api/admin/orders/${input.id}`, json({ status }, auth, "PATCH"));
  expect((await change("done")).status).toBe(409);
  for (const status of ["confirmed", "shipping", "done"]) expect((await change(status)).status).toBe(200);
  expect((await change("cancelled")).status).toBe(409);
});

test("người khác không đọc được đơn bằng cách gửi lại mã", async () => {
  const app = createTestApp();
  const input = orderInput();
  await app.request("/api/orders", json(input));
  const other = await app.request("/api/orders", json({ ...input, customer: { ...input.customer, phone: "0987654321" } }));
  expect(other.status).toBe(409);
});

test("máy chủ tự tính tiền và báo khi giá đã đổi", async () => {
  const app = createTestApp();
  const response = await app.request("/api/orders", json(orderInput({ expectedTotal: 1 })));
  expect(response.status).toBe(409);
  expect((await errorOf(response)).code).toBe("price_changed");
});

test("báo lỗi theo từng ô khi thông tin sai", async () => {
  const response = await createTestApp().request("/api/orders", json(orderInput({ customer: { name: "A", phone: "123", address: "" } })));
  expect(response.status).toBe(400);
  expect(Object.keys((await errorOf(response)).fields ?? {}).sort()).toEqual(["customer.address", "customer.name", "customer.phone"]);
});

test("giới hạn số lần đặt hàng", async () => {
  const app = createTestApp({ allowOrder: async () => false });
  expect((await app.request("/api/orders", json(orderInput()))).status).toBe(429);
});

test("khu quản trị cần đúng mã", async () => {
  const app = createTestApp();
  expect((await app.request("/api/admin/orders")).status).toBe(401);
  expect((await app.request("/api/admin/orders", { headers: { Authorization: "Bearer sai" } })).status).toBe(401);
  expect((await createTestApp({ adminToken: undefined }).request("/api/admin/orders", { headers: auth })).status).toBe(503);
});
