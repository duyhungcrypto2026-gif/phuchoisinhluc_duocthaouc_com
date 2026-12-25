import type { Article, ArticleIdea, ArticleIdeaInput, ArticleImageUpload, ArticleStatus } from "../../../../shared/contracts";

/** legacySlugs là các bài trên trang WordPress cũ mà bài này thay thế. */
export type StoredArticle = Omit<Article, "minutes" | "aiWritten"> & { legacySlugs: string[] };

/** Bài lưu trong cơ sở dữ liệu: bài mới, hoặc bản sửa của một bài có sẵn trong mã. */
export type SavedArticle = Omit<Article, "minutes"> & { status: ArticleStatus; notes: string[]; createdAt: string };

export interface ArticleRepository {
  /** Bài có sẵn trong mã, theo thứ tự hiển thị. */
  builtIn(): readonly StoredArticle[];
  /** Mới nhất trước. */
  saved(): Promise<SavedArticle[]>;
  findSaved(slug: string): Promise<SavedArticle | null>;
  save(article: SavedArticle): Promise<void>;
  remove(slug: string): Promise<void>;
  addImage(id: string, image: ArticleImageUpload): Promise<void>;
  findImage(id: string): Promise<ArticleImageUpload | null>;
}

export interface IdeaRepository {
  list(): Promise<ArticleIdea[]>;
  add(ideas: (ArticleIdeaInput & { id: string })[]): Promise<void>;
  /** Giữ một chủ đề để viết. Trả về null nếu không còn chủ đề chờ hoặc chủ đề đang được viết. */
  claim(id?: string): Promise<ArticleIdea | null>;
  fail(id: string, error: string): Promise<void>;
  remove(id: string): Promise<void>;
  isAutomatic(): Promise<boolean>;
  setAutomatic(value: boolean): Promise<void>;
}

export type Source = { name: string; url: string; text: string };

export interface SourceReader {
  isTrusted(url: string): boolean;
  read(url: string): Promise<Source>;
  search(englishTerm: string): Promise<Source[]>;
}
