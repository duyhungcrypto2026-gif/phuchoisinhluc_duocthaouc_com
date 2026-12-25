import type { Ai } from "../../kernel/ai";
import type { Database } from "../../kernel/database";
import type { ImageStore } from "./application/ports";
import { ArticleEditor } from "./application/article-editor";
import { ArticleService } from "./application/article-service";
import { ArticleWriter } from "./application/article-writer";
import { articleAdminRoutes, articleRoutes } from "./http/routes";
import { SqlArticleRepository } from "./infrastructure/sql-article-repository";
import { SqlIdeaRepository } from "./infrastructure/sql-idea-repository";
import { WebSourceReader } from "./infrastructure/web-source-reader";

export type { ArticleService };

export function createArticlesModule(db: Database, images: ImageStore, connectAi: () => Promise<Ai | undefined>, onWritten?: (slug: string) => Promise<void>) {
  const repository = new SqlArticleRepository(db);
  const service = new ArticleService(repository);
  const editor = new ArticleEditor(repository);
  const writer = new ArticleWriter(new SqlIdeaRepository(db), editor, new WebSourceReader(), images, connectAi, onWritten);
  return { service, editor, writer, routes: articleRoutes(service), adminRoutes: articleAdminRoutes(editor, writer) };
}
