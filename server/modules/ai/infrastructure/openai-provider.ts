import type { AiTask } from "../../../../shared/contracts";
import type { AiMessage, AiProvider } from "../../../kernel/ai";
import { decodeBase64, imageFile, type ImageFile } from "../../../kernel/image";
import { emptyAnswer, requestJson } from "./provider-errors";

const NAME = "OpenAI";
const API = "https://api.openai.com/v1";
const MAX_TOKENS = 16_000;
const MAX_REDRAW_SIZE = 1024;
const IMAGE_OPTIONS = { size: "1536x1024", quality: "medium", output_format: "webp", output_compression: 80 };
const NOT_WRITING = /image|audio|realtime|transcribe|tts|search|codex|instruct|live/;

type Answer = { status?: string; output?: { type: string; content?: { type: string; text?: string }[] }[] };

export class OpenAiProvider implements AiProvider {
  constructor(private readonly key: string) {}

  async listModels(task: AiTask) {
    const { data } = await this.call<{ data: { id: string; created: number }[] }>("/models");
    return data
      .filter(({ id }) => (task !== "write" ? id.startsWith("gpt-image") : /^(?:gpt-|o\d)/.test(id) && !NOT_WRITING.test(id)))
      .sort((a, b) => b.created - a.created)
      .map(({ id }) => ({ id, name: id }));
  }

  async write(model: string, messages: AiMessage[]) {
    const answer = await this.call<Answer>("/responses", { model, input: messages, max_output_tokens: MAX_TOKENS, store: false });
    const text = (answer.output ?? []).flatMap((item) => item.content ?? []).map((part) => (part.type === "output_text" ? (part.text ?? "") : "")).join("");
    if (!text.trim() || answer.status === "incomplete") throw emptyAnswer(NAME);
    return text;
  }

  readonly maxRedrawSize = MAX_REDRAW_SIZE;

  draw(model: string, prompt: string) {
    return this.paint("/images/generations", { model, prompt, ...IMAGE_OPTIONS });
  }

  redraw(model: string, prompt: string, { type, data }: ImageFile) {
    const form = new FormData();
    for (const [name, value] of Object.entries({ model, prompt, ...IMAGE_OPTIONS })) form.append(name, String(value));
    form.append("image", new Blob([decodeBase64(data)], { type }), `anh.${type.split("/")[1]}`);
    return this.paint("/images/edits", form);
  }

  private async paint(path: string, body: unknown): Promise<ImageFile> {
    const { data } = await this.call<{ data?: { b64_json?: string }[] }>(path, body);
    const image = imageFile(data?.[0]?.b64_json ?? "");
    if (!image) throw emptyAnswer(NAME);
    return image;
  }

  private call<Result>(path: string, body?: unknown) {
    return requestJson<Result>(NAME, API + path, { Authorization: `Bearer ${this.key}` }, body);
  }
}
