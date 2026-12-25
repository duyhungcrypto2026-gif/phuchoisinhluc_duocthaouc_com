import { Hono } from "hono";
import { aiKeySchema, driveFolderSchema, driveScriptUrlSchema, imageUploadSchema, photoProviderSchema, photoSearchSchema } from "../../../../shared/contracts";
import { parse, readJson } from "../../../http/validation";
import { decodeBase64 } from "../../../kernel/image";
import type { PhotoService } from "../application/photo-service";
import type { PhotoSettingsService } from "../application/photo-settings";

export const photoAdminRoutes = (photos: PhotoService, settings: PhotoSettingsService) =>
  new Hono()
    .get("/photo-settings", async (c) => c.json(await settings.get()))
    .put("/photo-settings/keys/:provider", async (c) => {
      await settings.setKey(parse(photoProviderSchema, c.req.param("provider")), parse(aiKeySchema, await readJson(c.req)).key);
      return c.json(await settings.get());
    })
    .delete("/photo-settings/keys/:provider", async (c) => {
      await settings.removeKey(parse(photoProviderSchema, c.req.param("provider")));
      return c.json(await settings.get());
    })
    .post("/photo-settings/drive/script", async (c) => c.json({ script: await settings.createDriveScript(parse(driveFolderSchema, await readJson(c.req)).folder) }))
    .put("/photo-settings/drive", async (c) => {
      await settings.connectDrive(parse(driveScriptUrlSchema, await readJson(c.req)).url);
      return c.json(await settings.get());
    })
    .delete("/photo-settings/drive", async (c) => {
      await settings.removeDrive();
      return c.json(await settings.get());
    })
    .get("/articles/:slug/photos", async (c) => c.json(await photos.forArticle(c.req.param("slug"))))
    .post("/articles/:slug/photos", async (c) => c.json(await photos.search(c.req.param("slug"), parse(photoSearchSchema, await readJson(c.req)))))
    .get("/photos/:id/file", async (c) => {
      const { type, data } = await photos.file(c.req.param("id"));
      return c.body(decodeBase64(data), 200, { "Content-Type": type, "X-Content-Type-Options": "nosniff" });
    })
    .post("/photos/:id/redesign", async (c) => c.json(await photos.redesign(c.req.param("id"), parse(imageUploadSchema, await readJson(c.req)))));
