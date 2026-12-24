import { ArticleService } from "./application/article-service";
import { articleRoutes } from "./http/routes";
import { FileArticleRepository } from "./infrastructure/file-article-repository";

export type { ArticleService };

export function createArticlesModule() {
  const service = new ArticleService(new FileArticleRepository());
  return { service, routes: articleRoutes(service) };
}
