import { expect, test } from "vitest";
import { storeInputSchema, type ApiError, type Store } from "../shared/contracts";
import { ADMIN_TOKEN, createTestApp, json } from "./helpers";

const auth = { Authorization: `Bearer ${ADMIN_TOKEN}` };
const input = { area: "Đà Nẵng", name: "Cửa hàng Thử", address: "1 Đường Thử", phones: ["0912 345 678"], website: "https://example.com/thu" };

test("danh sách nhập từ trang cũ đúng định dạng, nơi đang ẩn không hiện cho khách", async () => {
  const app = createTestApp();
  const shown = (await (await app.request("/api/stores")).json()) as Store[];
  const all = (await (await app.request("/api/admin/stores", { headers: auth })).json()) as Store[];
  expect([shown.length, all.length]).toEqual([16, 17]);
  for (const { id: _, ...store } of all) expect(storeInputSchema.parse(store)).toEqual(store);
});

test("thêm, sửa, ẩn và xoá nơi bán", async () => {
  const app = createTestApp();
  const names = async () => ((await (await app.request("/api/stores")).json()) as Store[]).map((store) => store.name);
  const created = await app.request("/api/admin/stores", json(input, auth));
  expect(created.status).toBe(201);
  const store = (await created.json()) as Store;
  expect(store).toMatchObject({ phones: ["0912345678"], active: true });
  expect((await names()).at(-1)).toBe("Cửa hàng Thử");
  const path = `/api/admin/stores/${store.id}`;
  expect((await app.request(path, json({ ...input, active: false }, auth, "PUT"))).status).toBe(200);
  expect(await names()).not.toContain("Cửa hàng Thử");
  expect((await app.request(path, { method: "DELETE", headers: auth })).status).toBe(204);
  expect((await app.request(path, { method: "DELETE", headers: auth })).status).toBe(404);
});

test("chặn người không có mã quản trị và dữ liệu sai", async () => {
  const app = createTestApp();
  expect((await app.request("/api/admin/stores", json(input))).status).toBe(401);
  const response = await app.request("/api/admin/stores", json({ ...input, phones: ["abc"], website: "javascript:alert(1)" }, auth));
  expect(response.status).toBe(400);
  expect(Object.keys(((await response.json()) as ApiError).error.fields!)).toEqual(["phones.0", "website"]);
});
