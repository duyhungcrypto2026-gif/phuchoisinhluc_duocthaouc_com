import type { AiProvider } from "../../kernel/ai";
import { AppError } from "../../kernel/errors";
import { decodeBase64, encodeBase64, imageFile, type ImageFile } from "../../kernel/image";

const MAX_TOKENS = 8000;
const TASK_NAMES = { write: "Text Generation", draw: "Text-to-Image", redraw: "Text-to-Image" };
/** Chỉ dòng FLUX.2 nhận ảnh đầu vào, và ảnh phải nhỏ hơn 512x512. */
const REDRAWS = /flux-2/;
const MAX_REDRAW_SIZE = 504;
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
  const paint = async (model: string, input: Record<string, unknown>) => {
    const answer = await attempt<{ image?: string } | ReadableStream>(() => ai.run(model, input));
    const data = answer instanceof ReadableStream ? encodeBase64(new Uint8Array(await new Response(answer).arrayBuffer())) : answer.image;
    const image = imageFile(data ?? "");
    if (!image) throw new AppError("unavailable", "AI chưa vẽ được ảnh. Hãy thử lại hoặc đổi model.");
    return image;
  };
  return {
    maxRedrawSize: MAX_REDRAW_SIZE,
    async listModels(task) {
      const models = await attempt<{ name: string }[]>(() => ai.models({ task: TASK_NAMES[task], per_page: 100 }));
      return models.filter(({ name }) => name.startsWith("@cf/") && !(task === "write" && NOT_WRITING.test(name)) && !(task === "redraw" && !REDRAWS.test(name))).map(({ name }) => ({ id: name, name: name.replace(/^@cf\//, "") }));
    },
    async write(model, messages) {
      const answer = await attempt<TextAnswer>(() => ai.run(model, { messages, max_tokens: MAX_TOKENS, temperature: 0.4 }));
      const text = answer.choices?.[0]?.message?.content ?? answer.response;
      if (typeof text !== "string" || !text.trim()) throw new AppError("unavailable", "AI trả về nội dung trống. Hãy thử lại hoặc đổi model.");
      return text;
    },
    draw: (model, prompt) => paint(model, drawingInput(model, prompt.slice(0, 2048))),
    async redraw(model, prompt, image) {
      if (!REDRAWS.test(model)) throw new AppError("invalid", "Model này không sửa được ảnh có sẵn. Hãy chọn một model FLUX.2 trong tab Model AI.");
      return paint(model, multipartInput(prompt.slice(0, 2048), image));
    },
  };
};

/** Mỗi dòng mô hình vẽ nhận dữ liệu một kiểu. */
function drawingInput(model: string, prompt: string): Record<string, unknown> {
  const seed = Math.floor(Math.random() * 1_000_000);
  if (model.includes("flux-1")) return { prompt, steps: 6, seed };
  if (!model.includes("flux")) return { prompt, width: 1280, height: 720, seed };
  return multipartInput(prompt);
}

/** Dòng FLUX.2 nhận dữ liệu dạng biểu mẫu, kèm ảnh nếu có. */
function multipartInput(prompt: string, image?: ImageFile) {
  const form = new FormData();
  if (image) form.append("input_image_0", new Blob([decodeBase64(image.data)], { type: image.type }));
  form.append("prompt", prompt);
  form.append("width", "1280");
  form.append("height", "720");
  const { body, headers } = new Response(form);
  return { multipart: { body, contentType: headers.get("Content-Type") } };
}
