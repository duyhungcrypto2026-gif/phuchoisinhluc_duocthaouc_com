import { Hono } from "hono";
import { articleIdeaInputSchema, articleInputSchema, illustrationRequestSchema, writingSettingsSchema } from "../../../../shared/contracts";
import { parse, readJson } from "../../../http/validation";
import type { ArticleEditor } from "../application/article-editor";
import type { ArticleService } from "../application/article-service";
import type { ArticleWriter } from "../application/article-writer";

export const articleRoutes = (articles: ArticleService) =>
  new Hono()
    .get("/articles", async (c) => c.json(await articles.listArticles()))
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
    .post("/article-images/draw", async (c) => c.json({ image: await writer.drawImage(parse(illustrationRequestSchema, await readJson(c.req)).description) }, 201))
    .get("/article-ideas", async (c) => c.json(await writer.queue()))
    .post("/article-ideas", async (c) => {
      await writer.addIdea(parse(articleIdeaInputSchema, await readJson(c.req)));
      return c.json(await writer.queue(), 201);
    })
    .post("/article-ideas/suggest", async (c) => {
      await writer.suggestIdeas();
      return c.json(await writer.queue(), 201);
    })
    .put("/article-ideas/settings", async (c) => {
      await writer.saveSettings(parse(writingSettingsSchema, await readJson(c.req)));
      return c.json(await writer.queue());
    })
    .post("/article-ideas/:id/write", async (c) => c.json(await writer.writeArticle(c.req.param("id")), 201))
    .delete("/article-ideas/:id", async (c) => {
      await writer.removeIdea(c.req.param("id"));
      return c.body(null, 204);
    });
