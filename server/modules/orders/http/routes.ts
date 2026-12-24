import { Hono, type MiddlewareHandler } from "hono";
import { z } from "zod";
import { createOrderSchema, orderStatusSchema } from "../../../../shared/contracts";
import { parse, readJson } from "../../../http/validation";
import type { OrderService } from "../application/order-service";

const listSchema = z.object({
  status: orderStatusSchema.optional(),
  page: z.coerce.number().int().min(1).max(10_000).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(20),
});

export const orderRoutes = (orders: OrderService, limit: MiddlewareHandler) =>
  new Hono().post("/orders", limit, async (c) => c.json(await orders.create(parse(createOrderSchema, await readJson(c.req))), 201));

export const orderAdminRoutes = (orders: OrderService) =>
  new Hono()
    .get("/orders", async (c) => c.json(await orders.list(parse(listSchema, c.req.query()))))
    .patch("/orders/:id", async (c) => {
      const { status } = parse(z.object({ status: orderStatusSchema }), await readJson(c.req));
      return c.json(await orders.changeStatus(c.req.param("id"), status));
    });
