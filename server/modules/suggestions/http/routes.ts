import { Hono, type MiddlewareHandler } from "hono";
import { productPicksSchema } from "../../../../shared/contracts";
import { parse, readJson } from "../../../http/validation";
import type { SuggestionService } from "../application/suggestion-service";

export const suggestionRoutes = (suggestions: SuggestionService, limitAttempts: MiddlewareHandler) =>
  new Hono()
    .get("/articles/:slug/products", async (c) => c.json(await suggestions.forReader(c.req.param("slug"))))
    .post("/articles/:slug/products/:product/clicks", limitAttempts, async (c) => {
      await suggestions.countClick(c.req.param("slug"), c.req.param("product"));
      return c.body(null, 204);
    });

export const suggestionAdminRoutes = (suggestions: SuggestionService) =>
  new Hono()
    .get("/contact-clicks", async (c) => c.json(await suggestions.clicks()))
    .get("/articles/:slug/products", async (c) => c.json(await suggestions.forAdmin(c.req.param("slug"))))
    .put("/articles/:slug/products", async (c) => c.json(await suggestions.save(c.req.param("slug"), parse(productPicksSchema, await readJson(c.req)))))
    .post("/articles/:slug/products/suggest", async (c) => c.json({ slugs: await suggestions.askAi(c.req.param("slug")) }));
