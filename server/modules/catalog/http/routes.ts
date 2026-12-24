import { Hono } from "hono";
import { productPatchSchema, productQuerySchema } from "../../../../shared/contracts";
import { parse, readJson } from "../../../http/validation";
import type { CatalogService } from "../application/catalog-service";

export const catalogRoutes = (catalog: CatalogService) =>
  new Hono()
    .get("/categories", async (c) => c.json(await catalog.listCategories()))
    .get("/tags", async (c) => c.json(await catalog.listTags()))
    .get("/products", async (c) => c.json(await catalog.findProducts(parse(productQuerySchema, c.req.query()))))
    .get("/products/:slug/related", async (c) => c.json(await catalog.findRelated(c.req.param("slug"))))
    .get("/products/:slug", async (c) => c.json(await catalog.getProduct(c.req.param("slug"))));

export const catalogAdminRoutes = (catalog: CatalogService) =>
  new Hono()
    .get("/products", async (c) => c.json(await catalog.findAllProducts(parse(productQuerySchema, c.req.query()))))
    .patch("/products/:slug", async (c) => c.json(await catalog.updateProduct(c.req.param("slug"), parse(productPatchSchema, await readJson(c.req)))));
