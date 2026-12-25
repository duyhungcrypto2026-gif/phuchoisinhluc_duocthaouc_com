import type { AiProviderId } from "../../../../shared/contracts";
import type { AiProvider } from "../../../kernel/ai";

export interface AiSettingsRepository {
  all(): Promise<Map<string, string>>;
  set(key: string, value: string): Promise<void>;
  remove(key: string): Promise<void>;
}

/** Mã hoá khoá API trước khi lưu. */
export interface SecretBox {
  lock(text: string): Promise<string>;
  /** Trả về null khi không mở được, thường vì ADMIN_TOKEN đã đổi. */
  open(sealed: string): Promise<string | null>;
}

export interface ProviderFactory {
  create(id: AiProviderId, key: string): AiProvider;
}
