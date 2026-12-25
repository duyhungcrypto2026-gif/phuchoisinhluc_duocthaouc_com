import type { AiProviderId } from "../../../../shared/contracts";
import type { AiProvider } from "../../../kernel/ai";

export interface AiSettingsRepository {
  all(): Promise<Map<string, string>>;
  set(key: string, value: string): Promise<void>;
  remove(key: string): Promise<void>;
}

export interface ProviderFactory {
  create(id: AiProviderId, key: string): AiProvider;
}
