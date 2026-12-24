import type { Database } from "../../kernel/database";
import { CatalogService } from "./application/catalog-service";
import { catalogAdminRoutes, catalogRoutes } from "./http/routes";
import { SqlCatalogRepository } from "./infrastructure/sql-catalog-repository";

export type { CatalogService };

export function createCatalogModule(db: Database) {
  const service = new CatalogService(new SqlCatalogRepository(db));
  return { service, routes: catalogRoutes(service), adminRoutes: catalogAdminRoutes(service) };
}
