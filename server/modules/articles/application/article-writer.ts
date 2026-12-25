import type { ArticleIdea, ArticleIdeaInput, ArticleQueue, ManagedArticle, WritingSettings } from "../../../../shared/contracts";
import { nodeText, plainText, type RichDoc, type RichNode } from "../../../../shared/rich-text";
import { slugify } from "../../../../shared/text";
import type { Ai } from "../../../kernel/ai";
import { AppError } from "../../../kernel/errors";
import { findIssues, findUnsupportedNumbers } from "../domain/content-rules";
import type { ArticleEditor } from "./article-editor";
import { parseDraft, splitBody, type Draft } from "./draft-parser";
import type { IdeaRepository, ImageStore, Source, SourceReader } from "./ports";
import { articlePrompt, correctionPrompt, ideasPrompt, illustrationPrompt, parseIdeas, searchTermPrompt } from "./prompts";

const SUGGESTION_COUNT = 6;
/** Ngừng tự viết khi còn chừng này bài nháp chưa duyệt, để không dồn việc cho người duyệt. */
const MAX_WAITING_DRAFTS = 6;

/** Hệ thống tự viết bài: đọc nguồn, viết, tự kiểm tra, vẽ ảnh rồi lưu nháp. Chỉ tự đăng khi người quản trị bật chế độ đó và bài đạt mọi kiểm tra. */
export class ArticleWriter {
  constructor(
    private readonly ideas: IdeaRepository,
    private readonly editor: ArticleEditor,
    private readonly sources: SourceReader,
    private readonly images: ImageStore,
    private readonly connect: () => Promise<Ai | undefined>,
    /** Việc làm thêm khi có bài mới, ví dụ tìm ảnh. Không được ném lỗi. */
    private readonly onWritten: (slug: string) => Promise<void> = async () => undefined,
  ) {}

  async queue(): Promise<ArticleQueue> {
    const [ideas, settings, ai] = await Promise.all([this.ideas.list(), this.ideas.getSettings(), this.connect()]);
    return { ideas, settings, available: Boolean(ai) };
  }

  saveSettings(settings: WritingSettings) {
    return this.ideas.saveSettings(settings);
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
    const fresh = parseIdeas(await (await this.requireAi()).write(ideasPrompt(titles, SUGGESTION_COUNT))).filter((idea) => {
      const key = slugify(idea.title);
      if (known.has(key)) return false;
      known.add(key);
      return true;
    });
    if (!fresh.length) throw new AppError("unavailable", "AI chưa đưa ra được chủ đề mới. Hãy thử lại.");
    await this.ideas.add(fresh.map((idea) => ({ ...idea, sourceUrls: [], id: crypto.randomUUID() })));
    return fresh.length;
  }

  async drawImage(description: string): Promise<string> {
    return this.draw(await this.requireAi(), description);
  }

  /** Chạy theo lịch. Trả về các bài đã viết. */
  async writeOnSchedule(): Promise<ManagedArticle[]> {
    const settings = await this.ideas.getSettings();
    if (!settings.automatic || !(await this.connect())) return [];
    const waiting = (await this.editor.list()).filter((article) => article.aiWritten && article.status === "draft").length;
    const written: ManagedArticle[] = [];
    for (let left = Math.min(settings.articlesPerRun, MAX_WAITING_DRAFTS - waiting); left > 0; left -= 1) {
      try {
        if (!(await this.ideas.list()).some((idea) => idea.status === "waiting")) await this.suggestIdeas();
        written.push(await this.writeArticle());
      } catch (error) {
        // Lý do đã được ghi vào chủ đề. Một chủ đề hỏng không chặn chủ đề sau.
        console.error(error);
      }
    }
    return written;
  }

  /** Viết một chủ đề trong hàng chờ. Không nêu id thì lấy chủ đề chờ lâu nhất. */
  async writeArticle(id?: string): Promise<ManagedArticle> {
    const [ai, settings] = await Promise.all([this.requireAi(), this.ideas.getSettings()]);
    const idea = await this.ideas.claim(id);
    if (!idea) throw new AppError("conflict", "Chủ đề này đang được viết hoặc không còn trong hàng chờ.");
    try {
      const sources = await this.collectSources(ai, idea);
      const sourceText = sources.map((source) => source.text).join(" ");
      const extras = { images: Math.max(0, settings.imagesPerArticle - 1), charts: settings.chartsPerArticle };
      const draft = await this.compose(ai, idea, sources, { ...extras, checkNumbers: settings.publishMode === "auto" });
      const image = settings.imagesPerArticle ? await this.tryDraw(ai, draft.picture || idea.title) : undefined;
      const body = JSON.stringify({ type: "doc", content: await this.illustrate(ai, draft.body, sourceText, extras) } satisfies RichDoc);
      const numbers = findUnsupportedNumbers(`${draft.title}\n${draft.summary}\n${plainText(body)}`, sourceText);
      const content = { title: draft.title, summary: draft.summary, body, sources: sources.map(({ name, url }) => ({ name, url })) };
      const passed = !findIssues(content).length && !numbers.length;
      const publish = settings.publishMode === "auto" && passed;
      const article = await this.editor.create(
        { ...content, topic: idea.topic, image, status: publish ? "published" : "draft" },
        {
          aiWritten: true,
          notes: publish
            ? []
            : [
                ...(settings.publishMode === "auto" ? ["Bài chưa đạt kiểm tra tự động nên không tự đăng."] : []),
                "Đọc và đối chiếu với nguồn trước khi đăng.",
                ...(numbers.length ? [`Các số không thấy trong nguồn, cần kiểm tra: ${numbers.slice(0, 15).join(", ")}.`] : []),
              ],
        },
      );
      await this.ideas.remove(idea.id);
      await this.onWritten(article.slug);
      return article;
    } catch (error) {
      await this.ideas.fail(idea.id, error instanceof AppError ? error.message : "Có lỗi khi viết bài. Hãy thử lại.");
      throw error;
    }
  }

  /** Vẽ hình và dựng biểu đồ vào đúng chỗ AI đã đánh dấu, trong giới hạn đã cài đặt. */
  private async illustrate(ai: Ai, body: string, sourceText: string, limits: { images: number; charts: number }): Promise<RichNode[]> {
    let { images, charts } = limits;
    const nodes: RichNode[] = [];
    for (const piece of splitBody(body)) {
      if (piece.type === "text") nodes.push(...piece.nodes);
      if (piece.type === "drawing" && images > 0) {
        images -= 1;
        const src = await this.tryDraw(ai, piece.description);
        if (src) nodes.push({ type: "image", attrs: { src, alt: piece.caption, title: piece.caption } });
      }
      if (piece.type === "chart" && charts > 0) {
        const chart: RichNode = { type: "infographic", attrs: { data: piece.data } };
        // Biểu đồ có số liệu lạ thì bỏ hẳn, vì người đọc tin con số trong hình hơn trong chữ.
        if (findUnsupportedNumbers(nodeText(chart), sourceText).length) continue;
        charts -= 1;
        nodes.push(chart);
      }
    }
    return nodes;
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

  private async compose(ai: Ai, idea: ArticleIdea, sources: Source[], options: { images: number; charts: number; checkNumbers: boolean }): Promise<Draft> {
    const messages = articlePrompt(idea, sources, options);
    const sourceText = sources.map((source) => source.text).join(" ");
    const check = (draft: Draft | null) => {
      if (!draft) return ["Câu trả lời chưa theo đúng mẫu TIÊU ĐỀ, TÓM TẮT, ẢNH, NỘI DUNG."];
      const numbers = options.checkNumbers ? findUnsupportedNumbers(`${draft.title}\n${draft.summary}\n${draft.body}`, sourceText) : [];
      return [...findIssues({ ...draft, sources }), ...(numbers.length ? [`Các số sau không có trong NGUỒN, hãy bỏ hoặc viết câu khác không cần số: ${numbers.join(", ")}.`] : [])];
    };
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

  private async draw(ai: Ai, description: string) {
    return this.images.add(await ai.draw(illustrationPrompt(description)), { byAi: true });
  }

  /** Thiếu một hình không làm hỏng cả bài. */
  private async tryDraw(ai: Ai, description: string) {
    try {
      return await this.draw(ai, description);
    } catch (error) {
      console.error(error);
      return undefined;
    }
  }

  private async requireAi(): Promise<Ai> {
    const ai = await this.connect();
    if (!ai) throw new AppError("unavailable", "Chưa có AI để viết bài. Hãy xem tab Model AI để cấu hình.");
    return ai;
  }
}
