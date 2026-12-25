export type AiMessage = { role: "system" | "user" | "assistant"; content: string };

/** Mô hình AI của nơi chạy. Không có thì trang vẫn hoạt động, chỉ tắt phần tự viết bài. */
export interface Ai {
  write(messages: AiMessage[]): Promise<string>;
  /** Trả về ảnh JPEG dạng base64. */
  draw(prompt: string): Promise<string>;
}
