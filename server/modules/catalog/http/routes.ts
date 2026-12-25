import { Hono } from "hono";
import { productInputSchema, productPatchSchema, productQuerySchema } from "../../../../shared/contracts";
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
    .get("/product-options", async (c) => c.json(await catalog.getProductOptions()))
    .post("/products", async (c) => c.json(await catalog.createProduct(parse(productInputSchema, await readJson(c.req))), 201))
    .get("/products/:slug", async (c) => c.json(await catalog.getManagedProduct(c.req.param("slug"))))
    .put("/products/:slug", async (c) => c.json(await catalog.replaceProduct(c.req.param("slug"), parse(productInputSchema, await readJson(c.req)))))
    .delete("/products/:slug", async (c) => {
      await catalog.removeProduct(c.req.param("slug"));
      return c.body(null, 204);
    })
    .patch("/products/:slug", async (c) => c.json(await catalog.updateProduct(c.req.param("slug"), parse(productPatchSchema, await readJson(c.req)))));
