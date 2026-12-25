import type { Ai } from "../../kernel/ai";
import { AppError } from "../../kernel/errors";

/** Mô hình viết tiếng Việt và mô hình vẽ, chạy trong Workers AI của Cloudflare. */
const WRITING_MODEL = "@cf/aisingapore/gemma-sea-lion-v4-27b-it";
const DRAWING_MODEL = "@cf/black-forest-labs/flux-1-schnell";
const MAX_TOKENS = 5000;

export type AiRunner = { run(model: string, input: Record<string, unknown>): Promise<unknown> };
type TextAnswer = { response?: unknown; choices?: { message?: { content?: unknown } }[] };

async function run<Result>(ai: AiRunner, model: string, input: Record<string, unknown>) {
  try {
    return (await ai.run(model, input)) as Result;
  } catch (error) {
    console.error(error);
    throw new AppError("unavailable", "AI của Cloudflare chưa trả lời. Nếu đã hết lượt miễn phí trong ngày, hãy thử lại sau 7 giờ sáng.");
  }
}

export const workersAi = (ai: AiRunner): Ai => ({
  async write(messages) {
    const answer = await run<TextAnswer>(ai, WRITING_MODEL, { messages, max_tokens: MAX_TOKENS, temperature: 0.4 });
    const text = answer.choices?.[0]?.message?.content ?? answer.response;
    if (typeof text !== "string" || !text.trim()) throw new AppError("unavailable", "AI trả về nội dung trống. Hãy thử lại.");
    return text;
  },
  async draw(prompt) {
    const { image } = await run<{ image?: string }>(ai, DRAWING_MODEL, { prompt: prompt.slice(0, 2048), steps: 6, seed: Math.floor(Math.random() * 1_000_000) });
    if (!image) throw new AppError("unavailable", "AI chưa vẽ được ảnh. Hãy thử lại.");
    return image;
  },
});
