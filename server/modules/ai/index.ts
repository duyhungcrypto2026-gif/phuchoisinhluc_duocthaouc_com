import type { AiProvider } from "../../kernel/ai";
import type { Database } from "../../kernel/database";
import { AiService } from "./application/ai-service";
import { aiAdminRoutes } from "./http/routes";
import { AesSecretBox } from "./infrastructure/aes-secret-box";
import { AnthropicProvider } from "./infrastructure/anthropic-provider";
import { GoogleProvider } from "./infrastructure/google-provider";
import { OpenAiProvider } from "./infrastructure/openai-provider";
import { SqlAiSettingsRepository } from "./infrastructure/sql-ai-settings-repository";

export type { AiService };

const PROVIDERS = { anthropic: AnthropicProvider, openai: OpenAiProvider, google: GoogleProvider };

export function createAiModule(db: Database, secret: string | undefined, builtIn?: AiProvider) {
  const service = new AiService(
    new SqlAiSettingsRepository(db),
    new AesSecretBox(secret),
    {
      create(id, key) {
        if (id === "cloudflare") throw new Error("Cloudflare không dùng khoá API.");
        return new PROVIDERS[id](key);
      },
    },
    builtIn,
  );
  return { service, adminRoutes: aiAdminRoutes(service) };
}
