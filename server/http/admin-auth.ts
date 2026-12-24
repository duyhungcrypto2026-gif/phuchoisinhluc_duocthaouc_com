import type { MiddlewareHandler } from "hono";
import { AppError } from "../kernel/errors";

const digest = async (value: string) => new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value)));

export const adminAuth =
  (adminToken: string | undefined): MiddlewareHandler =>
  async (c, next) => {
    if (!adminToken || adminToken.length < 16) throw new AppError("unavailable", "Chưa cấu hình ADMIN_TOKEN (ít nhất 16 ký tự).");
    const given = /^Bearer (.+)$/.exec(c.req.header("authorization") ?? "")?.[1] ?? "";
    const [a, b] = await Promise.all([digest(given), digest(adminToken)]);
    let difference = 0;
    a.forEach((byte, index) => (difference |= byte ^ b[index]!));
    if (difference !== 0) throw new AppError("unauthorized", "Mã quản trị không đúng.");
    c.header("Cache-Control", "no-store");
    await next();
  };
