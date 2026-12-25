import { aiChoicesSchema, aiProviderSchema, type AiChoices, type AiModel, type AiProviderId, type AiSettings, type AiTask, type AiTestResult } from "../../../../shared/contracts";
import type { Ai, AiProvider } from "../../../kernel/ai";
import { AppError } from "../../../kernel/errors";
import type { ImageFile } from "../../../kernel/image";
import type { AiSettingsRepository, ProviderFactory, SecretBox } from "./ports";

const DEFAULT_CHOICES: AiChoices = {
  write: { provider: "cloudflare", model: "@cf/aisingapore/gemma-sea-lion-v4-27b-it" },
  draw: { provider: "cloudflare", model: "@cf/black-forest-labs/flux-1-schnell" },
};
const CHOICES = "choices";
const keyName = (id: AiProviderId) => `key:${id}`;

type StoredKey = { sealed: string; ending: string };

export class AiService {
  constructor(
    private readonly settings: AiSettingsRepository,
    private readonly secrets: SecretBox,
    private readonly providers: ProviderFactory,
    /** AI có sẵn ở nơi chạy, không cần khoá. */
    private readonly builtIn: AiProvider | undefined,
  ) {}

  async getSettings(): Promise<AiSettings> {
    const stored = await this.settings.all();
    return {
      choices: readChoices(stored),
      providers: await Promise.all(
        aiProviderSchema.options.map(async (id) => ({ id, ready: Boolean(await this.find(id, stored)), keyEnding: readKey(stored, id)?.ending ?? null })),
      ),
    };
  }

  async setChoices(choices: AiChoices) {
    await this.settings.set(CHOICES, JSON.stringify(choices));
  }

  async setKey(id: AiProviderId, key: string) {
    if (id === "cloudflare") throw new AppError("invalid", "Cloudflare không cần khoá.");
    await this.settings.set(keyName(id), JSON.stringify({ sealed: await this.secrets.lock(key), ending: key.slice(-4) } satisfies StoredKey));
  }

  removeKey(id: AiProviderId) {
    return this.settings.remove(keyName(id));
  }

  async listModels(id: AiProviderId, task: AiTask): Promise<AiModel[]> {
    return (await this.require(id)).listModels(task);
  }

  /** Gọi thử đúng mô hình đang chọn, trước khi lưu. */
  async test(task: AiTask, { provider, model }: AiChoices[AiTask]): Promise<Omit<AiTestResult, "image"> & { image?: ImageFile }> {
    const target = await this.require(provider);
    if (task === "draw") return { image: await target.draw(model, "A bowl of brown rice on a wooden table, gouache illustration, warm light, no text.") };
    return { text: (await target.write(model, [{ role: "user", content: "Viết đúng một câu tiếng Việt có dấu, giới thiệu gạo lứt." }])).slice(0, 500) };
  }

  /** Mô hình viết phải sẵn sàng. Mô hình vẽ thiếu thì chỉ phần vẽ báo lỗi. */
  async connect(): Promise<Ai | undefined> {
    const stored = await this.settings.all();
    const { write, draw } = readChoices(stored);
    const [writer, painter] = await Promise.all([this.find(write.provider, stored), this.find(draw.provider, stored)]);
    if (!writer) return undefined;
    return {
      write: (messages) => writer.write(write.model, messages),
      draw: async (prompt) => {
        if (!painter) throw new AppError("unavailable", "Chưa cấu hình AI vẽ ảnh. Hãy xem tab Model AI.");
        return painter.draw(draw.model, prompt);
      },
    };
  }

  private async find(id: AiProviderId, stored: Map<string, string>): Promise<AiProvider | undefined> {
    if (id === "cloudflare") return this.builtIn;
    const saved = readKey(stored, id);
    const key = saved && (await this.secrets.open(saved.sealed));
    return key ? this.providers.create(id, key) : undefined;
  }

  private async require(id: AiProviderId) {
    const provider = await this.find(id, await this.settings.all());
    if (!provider) throw new AppError("unavailable", id === "cloudflare" ? "AI của Cloudflare chỉ có trên bản chạy ở Cloudflare." : "Hãy nhập khoá API của nhà cung cấp này trước. Nếu vừa đổi ADMIN_TOKEN thì cần nhập lại khoá.");
    return provider;
  }
}

function readKey(stored: Map<string, string>, id: AiProviderId) {
  const value = stored.get(keyName(id));
  return value ? (JSON.parse(value) as StoredKey) : undefined;
}

function readChoices(stored: Map<string, string>): AiChoices {
  const value = stored.get(CHOICES);
  const result = value ? aiChoicesSchema.safeParse(JSON.parse(value)) : undefined;
  return result?.success ? result.data : DEFAULT_CHOICES;
}
