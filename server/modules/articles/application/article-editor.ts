import type { ArticleImageUpload, ArticleInput, ManagedArticle } from "../../../../shared/contracts";
import { slugify } from "../../../../shared/text";
import { AppError } from "../../../kernel/errors";
import { findIssues } from "../domain/content-rules";
import type { ArticleRepository, SavedArticle } from "./ports";

export const imagePath = (id: string) => `/api/articles/images/${id}`;

const VIETNAM_OFFSET_MS = 7 * 3_600_000;
const today = () => new Date(Date.now() + VIETNAM_OFFSET_MS).toISOString().slice(0, 10);

/** Phần quản trị: soạn, sửa, đăng, ẩn bài. */
export class ArticleEditor {
  constructor(private readonly repository: ArticleRepository) {}

  async list(): Promise<ManagedArticle[]> {
    const builtIn = new Set(this.repository.builtIn().map((article) => article.slug));
    const saved = await this.repository.saved();
    const edited = new Set(saved.map((article) => article.slug));
    return [
      ...saved.map((article) => this.toManaged(article, builtIn.has(article.slug))),
      ...this.repository.builtIn().filter((article) => !edited.has(article.slug)).map(({ legacySlugs: _, ...article }) =>
        this.toManaged({ ...article, aiWritten: false, status: "published", notes: [], createdAt: article.updatedAt }, true, false)),
    ];
  }

  async create(input: ArticleInput, extra: Partial<Pick<SavedArticle, "aiWritten" | "notes">> = {}): Promise<ManagedArticle> {
    const base = slugify(input.title) || "bai-viet";
    const taken = new Set((await this.list()).map((article) => article.slug));
    let slug = base;
    for (let count = 2; taken.has(slug); count += 1) slug = `${base}-${count}`;
    return this.write({ aiWritten: false, notes: [], ...extra, ...input, slug, createdAt: new Date().toISOString(), updatedAt: today() }, false);
  }

  async update(slug: string, input: ArticleInput): Promise<ManagedArticle> {
    const current = (await this.list()).find((article) => article.slug === slug);
    if (!current) throw new AppError("not_found", "Không tìm thấy bài viết này.");
    const saved = await this.repository.findSaved(slug);
    return this.write(
      {
        ...input,
        slug,
        aiWritten: current.aiWritten,
        notes: input.status === "published" ? [] : current.notes,
        createdAt: saved?.createdAt ?? new Date().toISOString(),
        updatedAt: today(),
      },
      current.builtIn,
    );
  }

  /** Xoá bài, hoặc bỏ bản sửa để trở về bài gốc nếu là bài có sẵn. */
  async remove(slug: string) {
    if (!(await this.repository.findSaved(slug))) throw new AppError("not_found", "Không tìm thấy bài viết này.");
    await this.repository.remove(slug);
  }

  async addImage(image: ArticleImageUpload, byAi = false): Promise<{ image: string }> {
    const id = `${byAi ? "ai-" : ""}${crypto.randomUUID()}`;
    await this.repository.addImage(id, image);
    return { image: imagePath(id) };
  }

  private async write(article: SavedArticle, builtIn: boolean) {
    const issues = findIssues(article);
    if (article.status === "published" && issues.length) throw new AppError("invalid", `Chưa đăng được. ${issues.join(" ")}`);
    await this.repository.save(article);
    return this.toManaged(article, builtIn);
  }

  private toManaged({ createdAt: _, ...article }: SavedArticle, builtIn: boolean, edited = true): ManagedArticle {
    return { ...article, builtIn, edited, issues: findIssues(article) };
  }
}
