import { Hono } from "hono";
import type { ArticleService } from "../application/article-service";

export const articleRoutes = (articles: ArticleService) =>
  new Hono()
    .get("/articles", async (c) => c.json(await articles.listArticles()))
    .get("/articles/:slug", async (c) => c.json(await articles.getArticle(c.req.param("slug"))));
