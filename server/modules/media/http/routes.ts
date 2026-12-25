import { Hono, type Context } from "hono";
import { imageLinkSchema, imageUploadSchema } from "../../../../shared/contracts";
import { parse, readJson } from "../../../http/validation";
import { decodeBase64 } from "../../../kernel/image";
import type { MediaService } from "../application/media-service";

export function mediaRoutes(media: MediaService) {
  const show = async (c: Context) => {
    const { type, data } = await media.get(c.req.param("id")!);
    return c.body(decodeBase64(data), 200, { "Content-Type": type, "Cache-Control": "public, max-age=31536000, immutable" });
  };
  // Đường dẫn thứ hai dành cho các bài đã lưu trước khi có kho ảnh chung.
  return new Hono().get("/media/:id", show).get("/articles/images/:id", show);
}

export const mediaAdminRoutes = (media: MediaService) =>
  new Hono()
    .post("/media", async (c) => c.json({ image: await media.add(parse(imageUploadSchema, await readJson(c.req))) }, 201))
    /** Trả nguyên ảnh về trình duyệt để thu nhỏ, rồi trình duyệt tải lên như ảnh từ máy. */
    .post("/media/from-link", async (c) => {
      const { type, body } = await media.readFromWeb(parse(imageLinkSchema, await readJson(c.req)).url);
      return new Response(body, { headers: { "Content-Type": type, "X-Content-Type-Options": "nosniff" } });
    });
