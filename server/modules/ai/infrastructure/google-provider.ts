import type { AiTask } from "../../../../shared/contracts";
import type { AiMessage, AiProvider } from "../../../kernel/ai";
import type { ImageFile } from "../../../kernel/image";
import { emptyAnswer, requestJson } from "./provider-errors";

const NAME = "Google Gemini";
const API = "https://generativelanguage.googleapis.com";
const MAX_TOKENS = 16_000;
const NOT_WRITING = /image|tts|audio|live|embedding|robotics|computer-use|veo|lyria/;

type Part = { text?: string; thought?: boolean; inlineData?: { mimeType?: string; data?: string } };
const MAX_REDRAW_SIZE = 1024;
type Answer = { candidates?: { finishReason?: string; content?: { parts?: Part[] } }[] };

export class GoogleProvider implements AiProvider {
  constructor(private readonly key: string) {}

  async listModels(task: AiTask) {
    const { models = [] } = await this.call<{ models?: { name: string; displayName?: string; supportedGenerationMethods?: string[] }[] }>("/v1beta/models?pageSize=1000");
    return models
      .filter((model) => model.supportedGenerationMethods?.includes("generateContent"))
      .map((model) => ({ id: model.name.replace(/^models\//, ""), name: model.displayName ?? model.name }))
      .filter(({ id }) => id.startsWith("gemini") && (task !== "write" ? id.includes("image") : !NOT_WRITING.test(id)));
  }

  async write(model: string, messages: AiMessage[]) {
    const system = messages.filter((message) => message.role === "system").map((message) => ({ text: message.content }));
    const { candidates } = await this.call<Answer>(`/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
      ...(system.length ? { systemInstruction: { parts: system } } : {}),
      contents: messages.flatMap(({ role, content }) => (role === "system" ? [] : [{ role: role === "assistant" ? "model" : "user", parts: [{ text: content }] }])),
      generationConfig: { maxOutputTokens: MAX_TOKENS },
    });
    const text = (candidates?.[0]?.content?.parts ?? []).map((part) => (part.thought ? "" : (part.text ?? ""))).join("");
    if (!text.trim() || candidates?.[0]?.finishReason === "MAX_TOKENS") throw emptyAnswer(NAME);
    return text;
  }

  readonly maxRedrawSize = MAX_REDRAW_SIZE;

  draw(model: string, prompt: string) {
    return this.paint(model, [{ text: prompt }]);
  }

  redraw(model: string, prompt: string, { type, data }: ImageFile) {
    return this.paint(model, [{ inlineData: { mimeType: type, data } }, { text: prompt }]);
  }

  private async paint(model: string, parts: Part[]): Promise<ImageFile> {
    const { candidates } = await this.call<Answer>(`/v1/models/${encodeURIComponent(model)}:generateContent`, {
      contents: [{ role: "user", parts }],
      generationConfig: { responseModalities: ["TEXT", "IMAGE"], responseFormat: { image: { aspectRatio: "16:9", imageSize: "1K" } } },
    });
    const image = candidates?.[0]?.content?.parts?.find((part) => part.inlineData?.data && !part.thought)?.inlineData;
    if (!image?.data) throw emptyAnswer(NAME);
    return { type: image.mimeType ?? "image/png", data: image.data };
  }

  private call<Result>(path: string, body?: unknown) {
    return requestJson<Result>(NAME, API + path, { "x-goog-api-key": this.key }, body);
  }
}
