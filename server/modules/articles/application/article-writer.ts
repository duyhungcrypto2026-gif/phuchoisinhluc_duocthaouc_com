import type { ArticleIdea, ArticleIdeaInput, ArticleQueue, ManagedArticle } from "../../../../shared/contracts";
import { slugify } from "../../../../shared/text";
import type { Ai } from "../../../kernel/ai";
import { AppError } from "../../../kernel/errors";
import { findIssues, findUnsupportedNumbers } from "../domain/content-rules";
import type { ArticleEditor } from "./article-editor";
import type { IdeaRepository, Source, SourceReader } from "./ports";
import { articlePrompt, correctionPrompt, ideasPrompt, illustrationPrompt, parseDraft, parseIdeas, searchTermPrompt, type Draft } from "./prompts";

const SUGGESTION_COUNT = 6;
/** Ngừng tự viết khi còn chừng này bài nháp chưa duyệt, để không dồn việc cho người duyệt. */
const MAX_WAITING_DRAFTS = 6;

/** Hệ thống tự viết bài: đọc nguồn, viết, tự kiểm tra, vẽ ảnh rồi lưu nháp. Không bao giờ tự đăng. */
export class ArticleWriter {
  constructor(
    private readonly ideas: IdeaRepository,
    private readonly editor: ArticleEditor,
    private readonly sources: SourceReader,
    private readonly ai: Ai | undefined,
  ) {}

  async queue(): Promise<ArticleQueue> {
    const [ideas, automatic] = await Promise.all([this.ideas.list(), this.ideas.isAutomatic()]);
    return { ideas, automatic, available: Boolean(this.ai) };
  }

  setAutomatic(value: boolean) {
    return this.ideas.setAutomatic(value);
  }

  async addIdea(input: ArticleIdeaInput) {
    const untrusted = input.sourceUrls.find((url) => !this.sources.isTrusted(url));
    if (untrusted) throw new AppError("invalid", "Nguồn chưa nằm trong danh sách trang y tế tin cậy.", { sourceUrls: `Chưa nhận nguồn ${new URL(untrusted).hostname}. Hãy dùng trang của WHO, Bộ Y tế, Viện Dinh dưỡng, NHS, CDC, NIH, FDA, hoặc để trống để hệ thống tự tìm.` });
    await this.ideas.add([{ ...input, id: crypto.randomUUID() }]);
  }

  removeIdea(id: string) {
    return this.ideas.remove(id);
  }

  async suggestIdeas(): Promise<number> {
    const [articles, queued] = await Promise.all([this.editor.list(), this.ideas.list()]);
    const titles = [...articles, ...queued].map((item) => item.title);
    const known = new Set(titles.map(slugify));
    const fresh = parseIdeas(await this.requireAi().write(ideasPrompt(titles, SUGGESTION_COUNT))).filter((idea) => {
      const key = slugify(idea.title);
      if (known.has(key)) return false;
      known.add(key);
      return true;
    });
    if (!fresh.length) throw new AppError("unavailable", "AI chưa đưa ra được chủ đề mới. Hãy thử lại.");
    await this.ideas.add(fresh.map((idea) => ({ ...idea, sourceUrls: [], id: crypto.randomUUID() })));
    return fresh.length;
  }

  async drawImage(description: string) {
    const data = await this.requireAi().draw(illustrationPrompt(description));
    return this.editor.addImage({ type: "image/jpeg", data }, true);
  }

  /** Chạy theo lịch. */
  async writeOnSchedule(): Promise<ManagedArticle | null> {
    if (!this.ai || !(await this.ideas.isAutomatic())) return null;
    const waiting = (await this.editor.list()).filter((article) => article.aiWritten && article.status === "draft").length;
    if (waiting >= MAX_WAITING_DRAFTS) return null;
    if (!(await this.ideas.list()).some((idea) => idea.status === "waiting")) await this.suggestIdeas();
    return this.writeDraft();
  }

  /** Viết một chủ đề trong hàng chờ thành bài nháp. Không nêu id thì lấy chủ đề chờ lâu nhất. */
  async writeDraft(id?: string): Promise<ManagedArticle> {
    const ai = this.requireAi();
    const idea = await this.ideas.claim(id);
    if (!idea) throw new AppError("conflict", "Chủ đề này đang được viết hoặc không còn trong hàng chờ.");
    try {
      const sources = await this.collectSources(ai, idea);
      const draft = await this.compose(ai, idea, sources);
      const numbers = findUnsupportedNumbers(draft.body, sources.map((source) => source.text).join(" "));
      const article = await this.editor.create(
        {
          topic: idea.topic,
          title: draft.title,
          summary: draft.summary,
          body: draft.body,
          sources: sources.map(({ name, url }) => ({ name, url })),
          image: await this.tryDraw(draft.picture || idea.title),
          status: "draft",
        },
        {
          aiWritten: true,
          notes: [
            "Đọc và đối chiếu với nguồn trước khi đăng.",
            ...(numbers.length ? [`Các số không thấy trong nguồn, cần kiểm tra: ${numbers.slice(0, 15).join(", ")}.`] : []),
          ],
        },
      );
      await this.ideas.remove(idea.id);
      return article;
    } catch (error) {
      await this.ideas.fail(idea.id, error instanceof AppError ? error.message : "Có lỗi khi viết bài. Hãy thử lại.");
      throw error;
    }
  }

  private async collectSources(ai: Ai, idea: ArticleIdea): Promise<Source[]> {
    const read = await Promise.allSettled(idea.sourceUrls.map((url) => this.sources.read(url)));
    const found = read.flatMap((result) => (result.status === "fulfilled" ? [result.value] : []));
    if (found.length) return found;
    const term = idea.searchTerm || (await ai.write(searchTermPrompt(idea.title))).trim().slice(0, 80);
    const results = await this.sources.search(term).catch(() => []);
    if (!results.length) throw new AppError("unavailable", "Không đọc được nguồn tin cậy cho chủ đề này. Hãy thêm link nguồn hoặc đổi tiêu đề.");
    return results;
  }

  private async compose(ai: Ai, idea: ArticleIdea, sources: Source[]): Promise<Draft> {
    const messages = articlePrompt(idea, sources);
    const check = (draft: Draft | null) => (draft ? findIssues({ ...draft, sources }) : ["Câu trả lời chưa theo đúng mẫu TIÊU ĐỀ, TÓM TẮT, ẢNH, NỘI DUNG."]);
    const answer = await ai.write(messages);
    const first = parseDraft(answer);
    const issues = check(first);
    if (!issues.length) return first!;
    const second = parseDraft(await ai.write([...messages, { role: "assistant", content: answer }, correctionPrompt(issues)]));
    // Bài còn điểm chưa đạt vẫn được lưu nháp; trang quản trị hiện các điểm đó và không cho đăng.
    const best = second && check(second).length <= issues.length ? second : (first ?? second);
    if (!best) throw new AppError("unavailable", "AI chưa viết đúng mẫu bài. Hãy thử lại.");
    return best;
  }

  private async tryDraw(description: string) {
    try {
      return (await this.drawImage(description)).image;
    } catch (error) {
      console.error(error);
      return undefined;
    }
  }

  private requireAi(): Ai {
    if (!this.ai) throw new AppError("unavailable", "Tự viết bài và vẽ ảnh chỉ chạy trên bản Cloudflare.");
    return this.ai;
  }
}
