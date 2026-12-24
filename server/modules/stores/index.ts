import type { Database } from "../../kernel/database";
import { StoreService } from "./application/store-service";
import { storeAdminRoutes, storeRoutes } from "./http/routes";
import { SqlStoreRepository } from "./infrastructure/sql-store-repository";

export type { StoreService };

export function createStoresModule(db: Database) {
  const service = new StoreService(new SqlStoreRepository(db));
  return { service, routes: storeRoutes(service), adminRoutes: storeAdminRoutes(service) };
}
