import type { Ai } from "../../kernel/ai";
import type { Database } from "../../kernel/database";
import { AesSecretBox } from "../../kernel/secret-box";
import { PhotoService } from "./application/photo-service";
import { PhotoSettingsService } from "./application/photo-settings";
import type { ArticleSource, ImageStore } from "./application/ports";
import { photoAdminRoutes } from "./http/routes";
import { appsScriptDrive } from "./infrastructure/apps-script-drive";
import { photoDownloader } from "./infrastructure/photo-downloader";
import { photoLibraries } from "./infrastructure/photo-libraries";
import { SqlPhotoRepository, SqlPhotoSettingsRepository } from "./infrastructure/sql-photo-repository";

export function createPhotosModule(db: Database, secret: string | undefined, articles: ArticleSource, images: ImageStore, connectAi: () => Promise<Ai | undefined>) {
  const settings = new PhotoSettingsService(new SqlPhotoSettingsRepository(db), new AesSecretBox(secret), photoLibraries, appsScriptDrive);
  const service = new PhotoService(new SqlPhotoRepository(db), settings, articles, appsScriptDrive, photoDownloader, images, connectAi);
  return { service, adminRoutes: photoAdminRoutes(service, settings) };
}
