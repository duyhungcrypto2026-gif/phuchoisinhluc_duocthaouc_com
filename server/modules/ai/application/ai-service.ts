import { DEFAULT_REDRAW } from "../../../../shared/constants";
import { aiChoicesSchema, aiProviderSchema, type AiChoices, type AiModel, type AiProviderId, type AiSettings, type AiTask, type AiTestResult } from "../../../../shared/contracts";
import type { Ai, AiProvider } from "../../../kernel/ai";
import { AppError } from "../../../kernel/errors";
import { imageFile, type ImageFile } from "../../../kernel/image";
import type { SecretBox } from "../../../kernel/secret-box";
import type { AiSettingsRepository, ProviderFactory } from "./ports";

/** Hình đơn giản để thử model thiết kế lại ảnh. */
const SAMPLE_IMAGE = imageFile("iVBORw0KGgoAAAANSUhEUgAAAQAAAAEABAMAAACuXLVVAAAAMFBMVEXJoVymXzvz6tesakTn1bzv4820eE28iVDfx6PYu4fQrW/Fl3rDllbXt567hGTRrZO6SFSzAAAACXBIWXMAAAsTAAALEwEAmpwYAAAE1UlEQVR4nO2bT2gUVxzHfyAaXfbyY8oqxG7g5wxUylrX2HiqkhUhQVLKGiVtKTVE16NKIXvxoBLBIIiIgvHkRTC5JTSnYGlPueSUtFAoWNIepUpa2ksRZDd/TNyZ2fd783t5l9/nuNn3fp953/dmZyZvgDwDKkAagWdABUgj8AyoAGkEngEVII3AM6ACpBF4BlSANALPgAqQRuAZUAHSCDwDKkAagWdABUgj8AyoAGkEngEVII3AM6ACpBF4BlSANALPgAqQRuAZUAHSCDwDKkAagWdABUgj8AyoAGkEVpztuz0+MTX1BAAgNzU18ej22Nlti2Bw/HGz8PvkJh+dci4Q9U3EFt+QmBirOhQYHE+tvubAGwcw/+rQYzBkcsyBwNA9YLDnlrBAaHz06zyrSAr0G2TfwgMxgZB9+KtMVmQEhmwOv0nuloRAP2TgQXaB/iz1DQzAbf32BpD+5y+z1gd4mEXgo+z1AW7aC4TW838zuYq1wHWJ+gC7bQUOytQHuG8nEIkE0CBXtRL4Sqo+wFMbgUhsAFKHANzPgPRZAK6XQLuFAEl/iCTrA1TZAgdlBe6zBb6QFdjJFrguK7CbLXBPVmAPW+CJrECOLQDCqAAxIyhdkU2gY5EpcOO8rMCufTyBsHxYVmBHUGEJnMO9sgJX8SJLYBoDWYEydnIESogoOgl2IeJNhsAZRNkMriLipwyBaUTEH+Xq5xv9dZoLhI3v4345gZ+aHVaMBQ41vy83BM0BQJwxFuhdbbBXcgYg4gfGAtOrDaQWQmMJJE4CiPksKq+1CERCyG90VzUUKK01QCxICAxvdLdoKHBoo4XENFibAA3+MBQ48K4JHsta/7tNnR0xFOhFOYPN9WOXAcR8toJiBlvqY5ehwPSWVliwXgv5d/MvcR1CzGfLW5thcM2u/vz6+lunaCgw/F47xGM2gzDa0k3BUKDc0tJiEObjejEUwDh6WJfJHa2j2CCLAGLBeBTmRxK6sI9gleCSwVzIjya3NxQYTuqgkUQ91SFfTzp4ziRcTukDEbsvXYuVyM+Pdqe3LNqdiOIIemr1+sJCUyS/sFCv10YSB55/IlpBR3TZ/BhJYvpjdAYdcYR/QSLLDPuSTJhF7kWpMMYXpWSwDm0wviwnR8vA/MbkYzcCM8ybU3HMb07JySRg3J6Tk1MR5wFFyYUA5xENOciA9ZCKzskL8B7TheInQ+aDSrohLcB8VEvi05D7sJpW3F8MpQt8IivwN1uARIfgQ+ILlMrbMAMo7d/3J+XqHyUbgbDNDYo5hYrdFo6vpQRmbTexLMnU/8x+G8+yRP2i/TYeklgJQfIKaC8gMQ1ms21m+zxr/QtZt/P9k63+iewbGpcy1a8KbOlcclmfDASi/2zrX64Kbeu9a1f/L7l9xactzgfB95I7q79hnxOLv8juLY9e8Oq/rorvrv+WMQjFf11s74/upD1C3UThedXRCw7hC4PJGLw23FdvIUAU/tYmiOPPK65fchn4Iflp+Muft+VFp2jg/z9bq/e8/JX5fou1QIPBvt/nXtVq3eWgu1Z7NfdmzOINnyZAngEVII3AM6ACpBF4BlSANALPgAqQRuAZUAHSCDwDKkAagWdABUgj8AyoAGkEngEVII3AM6ACpBF4BlSANALyy1u5XpCO9KXWJQAAAABJRU5ErkJggg==")!;
const DEFAULT_CHOICES: AiChoices = {
  write: { provider: "cloudflare", model: "@cf/aisingapore/gemma-sea-lion-v4-27b-it" },
  draw: { provider: "cloudflare", model: "@cf/black-forest-labs/flux-1-schnell" },
  redraw: DEFAULT_REDRAW,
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
    if (task === "redraw") return { image: await target.redraw(model, "Turn this simple shape into a bowl of brown rice on a wooden table, gouache illustration, no text.", SAMPLE_IMAGE) };
    return { text: (await target.write(model, [{ role: "user", content: "Viết đúng một câu tiếng Việt có dấu, giới thiệu gạo lứt." }])).slice(0, 500) };
  }

  /** Mô hình viết phải sẵn sàng. Mô hình vẽ thiếu thì chỉ phần vẽ báo lỗi. */
  async connect(): Promise<Ai | undefined> {
    const stored = await this.settings.all();
    const { write, draw, redraw } = readChoices(stored);
    const [writer, painter, designer] = await Promise.all([write, draw, redraw].map(({ provider }) => this.find(provider, stored)));
    if (!writer) return undefined;
    return {
      write: (messages) => writer.write(write.model, messages),
      draw: async (prompt) => {
        if (!painter) throw new AppError("unavailable", "Chưa cấu hình AI vẽ ảnh. Hãy xem tab Model AI.");
        return painter.draw(draw.model, prompt);
      },
      redraw: async (prompt, image) => {
        if (!designer) throw new AppError("unavailable", "Chưa cấu hình AI thiết kế lại ảnh. Hãy xem tab Model AI.");
        return designer.redraw(redraw.model, prompt, image);
      },
      maxRedrawSize: designer?.maxRedrawSize ?? 0,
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
