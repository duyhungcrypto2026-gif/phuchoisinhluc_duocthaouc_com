import { Hono, type MiddlewareHandler } from "hono";
import { z } from "../../../../shared/zod";
import { createOrderSchema, orderLookupSchema, orderStatusSchema } from "../../../../shared/contracts";
import { parse, readJson } from "../../../http/validation";
import type { OrderService } from "../application/order-service";
import { ordersToCsv } from "./orders-csv";

const filterSchema = z.object({
  status: orderStatusSchema.optional(),
  q: z.string().trim().max(100).optional(),
});
const listSchema = filterSchema.extend({
  page: z.coerce.number().int().min(1).max(10_000).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(20),
});

export const orderRoutes = (orders: OrderService, limit: MiddlewareHandler) =>
  new Hono()
    .post("/orders", limit, async (c) => c.json(await orders.create(parse(createOrderSchema, await readJson(c.req))), 201))
    .post("/orders/lookup", limit, async (c) => {
      c.header("Cache-Control", "no-store");
      return c.json(await orders.track(parse(orderLookupSchema, await readJson(c.req))));
    });

export const orderAdminRoutes = (orders: OrderService) =>
  new Hono()
    .get("/orders", async (c) => c.json(await orders.list(parse(listSchema, c.req.query()))))
    .get("/orders.csv", async (c) =>
      c.body(ordersToCsv(await orders.listAll(parse(filterSchema, c.req.query()))), 200, { "Content-Type": "text/csv; charset=utf-8" }),
    )
    .patch("/orders/:id", async (c) => {
      const { status } = parse(z.object({ status: orderStatusSchema }), await readJson(c.req));
      return c.json(await orders.changeStatus(c.req.param("id"), status));
    });
