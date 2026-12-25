import type { ImageFile } from "../../../kernel/image";

export interface MediaRepository {
  add(id: string, image: ImageFile): Promise<void>;
  find(id: string): Promise<ImageFile | null>;
  listBefore(createdAt: string): Promise<string[]>;
  remove(ids: string[]): Promise<void>;
}

/** Đọc một ảnh trên mạng do người quản trị dán link. */
export interface ImageReader {
  read(url: string): Promise<{ type: string; body: ReadableStream<Uint8Array<ArrayBuffer>> | null }>;
}
