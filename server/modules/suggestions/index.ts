import type { MiddlewareHandler } from "hono";
import type { Ai } from "../../kernel/ai";
import type { Database } from "../../kernel/database";
import type { ArticleSource, ProductSource } from "./application/ports";
import { SuggestionService } from "./application/suggestion-service";
import { suggestionAdminRoutes, suggestionRoutes } from "./http/routes";
import { SqlSuggestionRepository } from "./infrastructure/sql-suggestion-repository";

export type { SuggestionService };

export function createSuggestionsModule(db: Database, articles: ArticleSource, products: ProductSource, connectAi: () => Promise<Ai | undefined>, limitAttempts: MiddlewareHandler) {
  const service = new SuggestionService(new SqlSuggestionRepository(db), articles, products, connectAi);
  return { service, routes: suggestionRoutes(service, limitAttempts), adminRoutes: suggestionAdminRoutes(service) };
}
