import type { HonoRequest } from "hono";
import type { z } from "zod";
import { AppError } from "../kernel/errors";

export function parse<Schema extends z.ZodType>(schema: Schema, input: unknown): z.output<Schema> {
  const result = schema.safeParse(input);
  if (result.success) return result.data;
  const fields: Record<string, string> = {};
  for (const issue of result.error.issues) fields[issue.path.join(".")] ??= issue.message;
  throw new AppError("invalid", "Thông tin gửi lên chưa hợp lệ.", fields);
}

export async function readJson(request: HonoRequest): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    throw new AppError("invalid", "Dữ liệu gửi lên không phải JSON.");
  }
}
