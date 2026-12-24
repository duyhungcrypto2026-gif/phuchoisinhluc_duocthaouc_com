import type { ArticleRepository } from "../application/ports";
import { articles } from "./content";

export class FileArticleRepository implements ArticleRepository {
  async list() {
    return articles;
  }
}
