import { Hono, type MiddlewareHandler } from "hono";
import { adminSignInSchema } from "../../shared/contracts";
import { AppError } from "../kernel/errors";
import { parse, readJson } from "./validation";

/** Mã SHA-256 của email quản trị (chữ thường). Repo công khai nên không ghi thẳng email ở đây. */
export const ADMIN_EMAIL_SHA256 = "ac30d29d76117c04dd90041a333f557927bb9dc572f4b3f00268f7fe6852db35";
const SESSION_MS = 7 * 86_400_000;
const encoder = new TextEncoder();

const hex = (bytes: ArrayBuffer) => [...new Uint8Array(bytes)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
const digest = async (value: string) => hex(await crypto.subtle.digest("SHA-256", encoder.encode(value)));

/** So sánh không để lộ vị trí sai qua thời gian xử lý. */
async function isSame(given: string, expected: string) {
  const [a, b] = await Promise.all([digest(given), digest(expected)]);
  let difference = 0;
  for (let index = 0; index < a.length; index += 1) difference |= a.charCodeAt(index) ^ b.charCodeAt(index);
  return difference === 0;
}

function requireSecret(adminToken: string | undefined): string {
  if (!adminToken || adminToken.length < 16) throw new AppError("unavailable", "Chưa đăng nhập được: ADMIN_TOKEN trên máy chủ còn trống hoặc ngắn hơn 16 ký tự.");
  return adminToken;
}

async function sign(expires: string, secret: string) {
  const key = await crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return hex(await crypto.subtle.sign("HMAC", key, encoder.encode(`admin:${expires}`)));
}

/** Phiên đăng nhập tự hết hạn. Đổi ADMIN_TOKEN thì mọi phiên cũ hết hiệu lực. */
export async function createSession(adminToken: string, now = Date.now()) {
  const expires = String(now + SESSION_MS);
  return `${expires}.${await sign(expires, adminToken)}`;
}

export const adminSession = (adminToken: string | undefined, emailSha256 = ADMIN_EMAIL_SHA256) =>
  new Hono().post("/", async (c) => {
    const secret = requireSecret(adminToken);
    const { email, password } = parse(adminSignInSchema, await readJson(c.req));
    const [emailMatches, passwordMatches] = await Promise.all([isSame(await digest(email.toLowerCase()), emailSha256), isSame(password.trim(), secret.trim())]);
    if (!emailMatches || !passwordMatches) throw new AppError("unauthorized", "Email hoặc mật khẩu không đúng.");
    c.header("Cache-Control", "no-store");
    return c.json({ token: await createSession(secret) });
  });

export const adminAuth =
  (adminToken: string | undefined): MiddlewareHandler =>
  async (c, next) => {
    const secret = requireSecret(adminToken);
    const [, expires = "", signature = ""] = /^Bearer (\d+)\.([\da-f]+)$/.exec(c.req.header("authorization") ?? "") ?? [];
    if (!expires || Number(expires) < Date.now() || !(await isSame(signature, await sign(expires, secret)))) throw new AppError("unauthorized", "Phiên đăng nhập đã hết. Hãy đăng nhập lại.");
    c.header("Cache-Control", "no-store");
    await next();
  };
