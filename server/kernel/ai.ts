import type { ImageFile } from "./image";

export type AiMessage = { role: "system" | "user" | "assistant"; content: string };

/** Mô hình đã chọn trong trang quản trị. */
export interface Ai {
  write(messages: AiMessage[]): Promise<string>;
  /** Vẽ ảnh ngang, dùng làm hình minh hoạ. */
  draw(prompt: string): Promise<ImageFile>;
}

export type AiTask = "write" | "draw";

/** Một nhà cung cấp AI đã sẵn sàng dùng. */
export interface AiProvider {
  listModels(task: AiTask): Promise<{ id: string; name: string }[]>;
  write(model: string, messages: AiMessage[]): Promise<string>;
  draw(model: string, prompt: string): Promise<ImageFile>;
}
