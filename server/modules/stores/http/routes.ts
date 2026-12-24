import { Hono } from "hono";
import { storeInputSchema } from "../../../../shared/contracts";
import { parse, readJson } from "../../../http/validation";
import type { StoreService } from "../application/store-service";

export const storeRoutes = (stores: StoreService) => new Hono().get("/stores", async (c) => c.json(await stores.listStores()));

export const storeAdminRoutes = (stores: StoreService) =>
  new Hono()
    .get("/stores", async (c) => c.json(await stores.listAllStores()))
    .post("/stores", async (c) => c.json(await stores.addStore(parse(storeInputSchema, await readJson(c.req))), 201))
    .put("/stores/:id", async (c) => c.json(await stores.updateStore(c.req.param("id"), parse(storeInputSchema, await readJson(c.req)))))
    .delete("/stores/:id", async (c) => {
      await stores.removeStore(c.req.param("id"));
      return c.body(null, 204);
    });
