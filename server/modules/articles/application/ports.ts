import type { Article } from "../../../../shared/contracts";

/** legacySlugs là các bài trên trang WordPress cũ mà bài này thay thế. */
export type StoredArticle = Omit<Article, "minutes"> & { legacySlugs: string[] };

export interface ArticleRepository {
  list(): Promise<StoredArticle[]>;
}
