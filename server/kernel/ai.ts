import type { ImageFile } from "./image";

export type AiMessage = { role: "system" | "user" | "assistant"; content: string };

/** Mô hình đã chọn trong trang quản trị. */
export interface Ai {
  write(messages: AiMessage[]): Promise<string>;
  /** Vẽ ảnh ngang, dùng làm hình minh hoạ. */
  draw(prompt: string): Promise<ImageFile>;
  /** Vẽ một ảnh mới dựa trên ảnh có sẵn. */
  redraw(prompt: string, image: ImageFile): Promise<ImageFile>;
  /** Cạnh dài nhất, tính bằng pixel, của ảnh đưa vào redraw. */
  readonly maxRedrawSize: number;
}

export type AiTask = "write" | "draw" | "redraw";

/** Phong cách chung của tranh minh hoạ trên trang. */
export const ILLUSTRATION_STYLE = "Gouache still-life illustration, warm morning light, cream paper background, sage green, ochre and terracotta palette, soft shadows, simple composition. No people, no text, no letters, no logos, no pills.";

/** Một nhà cung cấp AI đã sẵn sàng dùng. */
export interface AiProvider {
  listModels(task: AiTask): Promise<{ id: string; name: string }[]>;
  write(model: string, messages: AiMessage[]): Promise<string>;
  draw(model: string, prompt: string): Promise<ImageFile>;
  redraw(model: string, prompt: string, image: ImageFile): Promise<ImageFile>;
  readonly maxRedrawSize: number;
}
