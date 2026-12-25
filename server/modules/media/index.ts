import type { Database } from "../../kernel/database";
import { MediaService } from "./application/media-service";
import { mediaAdminRoutes, mediaRoutes } from "./http/routes";
import { SqlMediaRepository } from "./infrastructure/sql-media-repository";
import { WebImageReader } from "./infrastructure/web-image-reader";

export type { MediaService };

export function createMediaModule(db: Database) {
  const service = new MediaService(new SqlMediaRepository(db), new WebImageReader());
  return { service, routes: mediaRoutes(service), adminRoutes: mediaAdminRoutes(service) };
}
