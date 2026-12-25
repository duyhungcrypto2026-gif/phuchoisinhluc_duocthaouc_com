import type { AiProvider } from "../../kernel/ai";
import { AppError } from "../../kernel/errors";
import { encodeBase64, imageFile } from "../../kernel/image";

const MAX_TOKENS = 8000;
const TASK_NAMES = { write: "Text Generation", draw: "Text-to-Image" };
const NOT_WRITING = /guard|coder|lora|embedding/;

export type AiRunner = {
  run(model: string, input: Record<string, unknown>): Promise<unknown>;
  models(params: { task: string; per_page: number }): Promise<{ name: string }[]>;
};
type TextAnswer = { response?: unknown; choices?: { message?: { content?: unknown } }[] };

/** Workers AI: mô hình có sẵn của Cloudflare, không cần khoá API. */
export const workersAi = (ai: AiRunner): AiProvider => {
  const attempt = async <Result>(work: () => Promise<unknown>) => {
    try {
      return (await work()) as Result;
    } catch (error) {
      console.error(error);
      throw new AppError("unavailable", "AI của Cloudflare chưa chạy được. Có thể đã hết lượt miễn phí trong ngày (làm mới lúc 7 giờ sáng), hoặc model đã chọn không còn. Hãy thử lại sau hoặc đổi model.");
    }
  };
  return {
    async listModels(task) {
      const models = await attempt<{ name: string }[]>(() => ai.models({ task: TASK_NAMES[task], per_page: 100 }));
      return models.filter(({ name }) => name.startsWith("@cf/") && !(task === "write" && NOT_WRITING.test(name))).map(({ name }) => ({ id: name, name: name.replace(/^@cf\//, "") }));
    },
    async write(model, messages) {
      const answer = await attempt<TextAnswer>(() => ai.run(model, { messages, max_tokens: MAX_TOKENS, temperature: 0.4 }));
      const text = answer.choices?.[0]?.message?.content ?? answer.response;
      if (typeof text !== "string" || !text.trim()) throw new AppError("unavailable", "AI trả về nội dung trống. Hãy thử lại hoặc đổi model.");
      return text;
    },
    async draw(model, prompt) {
      const answer = await attempt<{ image?: string } | ReadableStream>(() => ai.run(model, drawingInput(model, prompt.slice(0, 2048))));
      const data = answer instanceof ReadableStream ? encodeBase64(new Uint8Array(await new Response(answer).arrayBuffer())) : answer.image;
      const image = imageFile(data ?? "");
      if (!image) throw new AppError("unavailable", "AI chưa vẽ được ảnh. Hãy thử lại hoặc đổi model.");
      return image;
    },
  };
};

/** Mỗi dòng mô hình vẽ nhận dữ liệu một kiểu. */
function drawingInput(model: string, prompt: string): Record<string, unknown> {
  const seed = Math.floor(Math.random() * 1_000_000);
  if (model.includes("flux-1")) return { prompt, steps: 6, seed };
  if (!model.includes("flux")) return { prompt, width: 1280, height: 720, seed };
  const form = new FormData();
  form.append("prompt", prompt);
  form.append("width", "1280");
  form.append("height", "720");
  const { body, headers } = new Response(form);
  return { multipart: { body, contentType: headers.get("Content-Type") } };
}
