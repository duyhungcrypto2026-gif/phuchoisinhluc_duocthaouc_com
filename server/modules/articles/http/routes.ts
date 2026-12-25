import { Hono } from "hono";
import { articleIdeaInputSchema, articleImageUploadSchema, articleInputSchema, articleQueueSettingsSchema, illustrationRequestSchema } from "../../../../shared/contracts";
import { parse, readJson } from "../../../http/validation";
import { AppError } from "../../../kernel/errors";
import type { ArticleEditor } from "../application/article-editor";
import type { ArticleService } from "../application/article-service";
import type { ArticleWriter } from "../application/article-writer";

export const articleRoutes = (articles: ArticleService) =>
  new Hono()
    .get("/articles", async (c) => c.json(await articles.listArticles()))
    .get("/articles/images/:id", async (c) => {
      const image = await articles.findImage(c.req.param("id"));
      if (!image) throw new AppError("not_found", "Không tìm thấy ảnh này.");
      const bytes = Uint8Array.from(atob(image.data), (character) => character.charCodeAt(0));
      return c.body(bytes, 200, { "Content-Type": image.type, "Cache-Control": "public, max-age=31536000, immutable" });
    })
    .get("/articles/:slug", async (c) => c.json(await articles.getArticle(c.req.param("slug"))));

export const articleAdminRoutes = (editor: ArticleEditor, writer: ArticleWriter) =>
  new Hono()
    .get("/articles", async (c) => c.json(await editor.list()))
    .post("/articles", async (c) => c.json(await editor.create(parse(articleInputSchema, await readJson(c.req))), 201))
    .put("/articles/:slug", async (c) => c.json(await editor.update(c.req.param("slug"), parse(articleInputSchema, await readJson(c.req)))))
    .delete("/articles/:slug", async (c) => {
      await editor.remove(c.req.param("slug"));
      return c.body(null, 204);
    })
    .post("/article-images", async (c) => c.json(await editor.addImage(parse(articleImageUploadSchema, await readJson(c.req))), 201))
    .post("/article-images/draw", async (c) => c.json(await writer.drawImage(parse(illustrationRequestSchema, await readJson(c.req)).description), 201))
    .get("/article-ideas", async (c) => c.json(await writer.queue()))
    .post("/article-ideas", async (c) => {
      await writer.addIdea(parse(articleIdeaInputSchema, await readJson(c.req)));
      return c.json(await writer.queue(), 201);
    })
    .post("/article-ideas/suggest", async (c) => {
      await writer.suggestIdeas();
      return c.json(await writer.queue(), 201);
    })
    .patch("/article-ideas", async (c) => {
      await writer.setAutomatic(parse(articleQueueSettingsSchema, await readJson(c.req)).automatic);
      return c.json(await writer.queue());
    })
    .post("/article-ideas/:id/write", async (c) => c.json(await writer.writeDraft(c.req.param("id")), 201))
    .delete("/article-ideas/:id", async (c) => {
      await writer.removeIdea(c.req.param("id"));
      return c.body(null, 204);
    });
