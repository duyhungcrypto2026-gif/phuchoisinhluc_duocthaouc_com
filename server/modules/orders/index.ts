import type { MiddlewareHandler } from "hono";
import type { Database } from "../../kernel/database";
import { OrderService } from "./application/order-service";
import type { ProductPrices } from "./application/ports";
import { orderAdminRoutes, orderRoutes } from "./http/routes";
import { SqlOrderRepository } from "./infrastructure/sql-order-repository";

export function createOrdersModule(db: Database, products: ProductPrices, limit: MiddlewareHandler) {
  const service = new OrderService(new SqlOrderRepository(db), products);
  return { service, routes: orderRoutes(service, limit), adminRoutes: orderAdminRoutes(service) };
}
