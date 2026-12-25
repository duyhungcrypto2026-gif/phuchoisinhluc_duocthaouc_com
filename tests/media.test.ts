import path from "node:path";
import { afterEach, expect, test, vi } from "vitest";
import { runSchedule } from "../server/app";
import { openSqlite } from "../server/platform/node/sqlite-database";
import { adminHeaders, createTestApp, json } from "./helpers";

const send = (app: ReturnType<typeof createTestApp>, route: string, data: unknown) => app.request(`/api/admin${route}`, json(data, adminHeaders));
const upload = async (app: ReturnType<typeof createTestApp>, data: string) => ((await (await send(app, "/media", { type: "image/webp", data })).json()) as { image: string }).image;
afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

test("tải ảnh lên rồi xem lại đúng ảnh đó, kể cả ảnh lớn phải lưu nhiều phần", async () => {
  const app = createTestApp();
  const data = Buffer.alloc(900_000, "anh thu nghiem ").toString("base64");
  const response = await app.request(await upload(app, data));
  expect(response.headers.get("content-type")).toBe("image/webp");
  expect(Buffer.from(await response.arrayBuffer()).toString("base64")).toBe(data);
  expect((await app.request("/api/media/khong-co")).status).toBe(404);
});

test("từ chối ảnh sai loại, quá lớn, và người chưa đăng nhập", async () => {
  const app = createTestApp();
  expect((await send(app, "/media", { type: "image/svg+xml", data: "AAAA" })).status).toBe(400);
  expect((await send(app, "/media", { type: "image/webp", data: "A".repeat(1_600_000) })).status).toBe(400);
  expect((await app.request("/api/admin/media", json({ type: "image/webp", data: "AAAA" }))).status).toBe(401);
});

test("lấy ảnh từ link web và link chia sẻ Google Drive", async () => {
  const fetchMock = vi.fn(async (_: string) => new Response("anh", { headers: { "content-type": "image/png" } }));
  vi.stubGlobal("fetch", fetchMock);
  const app = createTestApp();
  const response = await send(app, "/media/from-link", { url: "https://drive.google.com/file/d/abc_123-X/view?usp=sharing" });
  expect(response.headers.get("content-type")).toBe("image/png");
  expect(await response.text()).toBe("anh");
  expect(fetchMock.mock.calls[0]![0]).toBe("https://drive.google.com/thumbnail?id=abc_123-X&sz=w1600");
});

test("không đọc địa chỉ nội bộ, trang web thường hay link chuyển hướng vào trong", async () => {
  const fetchMock = vi.fn(async (url: string) => (url.includes("chuyen") ? new Response(null, { status: 302, headers: { location: "https://169.254.169.254/" } }) : new Response("<html>", { headers: { "content-type": "text/html" } })));
  vi.stubGlobal("fetch", fetchMock);
  const app = createTestApp();
  for (const url of ["http://example.com/a.png", "https://127.0.0.1/a.png", "https://localhost/a.png", "https://may.internal/a.png", "https://example.com:8443/a.png"]) expect((await send(app, "/media/from-link", { url })).status, url).toBe(400);
  expect(fetchMock).not.toHaveBeenCalled();
  expect((await send(app, "/media/from-link", { url: "https://example.com/chuyen" })).status).toBe(400);
  expect((await send(app, "/media/from-link", { url: "https://example.com/trang" })).status).toBe(400);
  expect(fetchMock).toHaveBeenCalledTimes(2);
});

test("dọn ảnh cũ không còn dùng, giữ ảnh đang nằm trong sản phẩm", async () => {
  const db = openSqlite(":memory:", path.resolve("migrations"));
  const app = createTestApp({ db });
  const [used, unused] = [await upload(app, "AAAA"), await upload(app, "BBBB")];
  const product = { name: "Gạo thử ảnh", categorySlug: null, tagSlugs: [], images: [], summary: "", price: 0, active: true, featured: false };
  const description = JSON.stringify({ type: "doc", content: [{ type: "image", attrs: { src: used } }] });
  expect((await send(app, "/products", { ...product, description })).status).toBe(201);
  await runSchedule({ db });
  expect((await app.request(unused)).status).toBe(200);
  vi.useFakeTimers({ now: Date.now() + 8 * 86_400_000, toFake: ["Date"] });
  await runSchedule({ db });
  expect((await app.request(unused)).status).toBe(404);
  expect((await app.request(used)).status).toBe(200);
});
