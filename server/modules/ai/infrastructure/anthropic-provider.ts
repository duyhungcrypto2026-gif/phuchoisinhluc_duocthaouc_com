import Anthropic from "@anthropic-ai/sdk";
import type { AiTask } from "../../../../shared/contracts";
import type { AiMessage, AiProvider } from "../../../kernel/ai";
import { AppError } from "../../../kernel/errors";
import { emptyAnswer, providerError } from "./provider-errors";

const NAME = "Anthropic";
const MAX_TOKENS = 16_000;
/** Các model nhận tham số fallbacks: khi bộ lọc an toàn từ chối nhầm, máy chủ tự chuyển sang model khác. */
const WITH_FALLBACK = /^claude-(?:fable-5-[12]|opus-5(?:-[56])?|sonnet-5-[56])$/;

export class AnthropicProvider implements AiProvider {
  private readonly client: Anthropic;

  constructor(apiKey: string) {
    this.client = new Anthropic({ apiKey });
  }

  async listModels(task: AiTask) {
    if (task !== "write") return [];
    return this.call(async () => (await this.client.models.list({ limit: 100 })).data.map((model) => ({ id: model.id, name: model.display_name })));
  }

  async write(model: string, messages: AiMessage[]) {
    const answer = await this.call(() =>
      this.client.beta.messages
        .stream({
          model,
          max_tokens: MAX_TOKENS,
          system: messages.filter((message) => message.role === "system").map((message) => message.content).join("\n\n") || undefined,
          messages: messages.flatMap(({ role, content }) => (role === "system" ? [] : [{ role, content }])),
          ...(WITH_FALLBACK.test(model) ? { betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" as const } : {}),
        })
        .finalMessage(),
    );
    if (answer.stop_reason === "refusal") throw new AppError("unavailable", "Claude từ chối viết chủ đề này. Hãy đổi tiêu đề hoặc đổi model.");
    const text = answer.content.map((block) => (block.type === "text" ? block.text : "")).join("");
    if (!text.trim() || answer.stop_reason === "max_tokens") throw emptyAnswer(NAME);
    return text;
  }

  readonly maxRedrawSize = 0;

  redraw(): Promise<never> {
    return this.draw();
  }

  async draw(): Promise<never> {
    throw new AppError("invalid", "Claude không vẽ ảnh. Hãy chọn nhà cung cấp khác cho phần vẽ.");
  }

  private async call<Result>(work: () => Promise<Result>): Promise<Result> {
    try {
      return await work();
    } catch (error) {
      if (!(error instanceof Anthropic.APIError)) throw error;
      console.error(`${NAME} trả về mã ${error.status}`);
      throw providerError(NAME, error.status);
    }
  }
}
