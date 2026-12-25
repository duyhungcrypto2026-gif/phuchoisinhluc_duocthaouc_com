import { createHash } from "node:crypto";
import { expect, test } from "vitest";
import { createSession } from "../server/http/admin-auth";
import { ADMIN_TOKEN, adminHeaders, createTestApp, json } from "./helpers";

const EMAIL = "quan.tri@example.com";
const adminEmailSha256 = createHash("sha256").update(EMAIL).digest("hex");
const app = createTestApp({ adminEmailSha256 });
const signIn = (email: string, password: string, target = app) => target.request("/api/admin/session", json({ email, password }));

test("đăng nhập bằng đúng email và ADMIN_TOKEN thì vào được trang quản trị", async () => {
  const response = await signIn(" Quan.Tri@example.com ", ADMIN_TOKEN);
  expect(response.status).toBe(200);
  const { token } = (await response.json()) as { token: string };
  expect(token).not.toContain(ADMIN_TOKEN);
  expect((await app.request("/api/admin/articles", { headers: { Authorization: `Bearer ${token}` } })).status).toBe(200);
});

test("sai email hoặc sai mật khẩu đều bị từ chối với cùng một câu", async () => {
  for (const [email, password] of [["khac@example.com", ADMIN_TOKEN], [EMAIL, "sai-mat-khau-0123456789"]] as const) {
    const response = await signIn(email, password);
    expect(response.status).toBe(401);
    expect(await response.text()).toContain("Email hoặc mật khẩu không đúng.");
  }
});

test("từ chối phiên hết hạn, phiên bị sửa và ADMIN_TOKEN gửi thẳng", async () => {
  const valid = await createSession(ADMIN_TOKEN);
  const signature = valid.split(".")[1];
  for (const token of [await createSession(ADMIN_TOKEN, Date.now() - 8 * 86_400_000), await createSession("another-admin-token-012345"), `${Date.now() + 9e9}.${signature}`, ADMIN_TOKEN, ""]) {
    expect((await app.request("/api/admin/articles", { headers: { Authorization: `Bearer ${token}` } })).status).toBe(401);
  }
  expect((await app.request("/api/admin/articles")).status).toBe(401);
});

test("báo rõ khi ADMIN_TOKEN trống hoặc quá ngắn", async () => {
  for (const adminToken of [undefined, "ngan"]) {
    const response = await signIn(EMAIL, "ngan", createTestApp({ adminToken, adminEmailSha256 }));
    expect(response.status).toBe(503);
    expect(await response.text()).toContain("ADMIN_TOKEN");
  }
});

test("giới hạn số lần thử đăng nhập", async () => {
  let left = 2;
  const limited = createTestApp({ adminEmailSha256, allowAttempt: async () => left-- > 0 });
  const statuses = [];
  for (let attempt = 0; attempt < 3; attempt += 1) statuses.push((await signIn(EMAIL, "sai", limited)).status);
  expect(statuses).toEqual([401, 401, 429]);
});

test("trang quản trị ở /admin, link cũ chuyển hướng tới đó", async () => {
  const page = await app.request("/admin");
  expect(page.status).toBe(200);
  expect(await page.text()).toContain('content="noindex"');
  const old = await app.request("/quan-tri");
  expect([old.status, old.headers.get("location")]).toEqual([301, "/admin"]);
  expect((await app.request("/api/admin/stores", { headers: adminHeaders })).status).toBe(200);
});
