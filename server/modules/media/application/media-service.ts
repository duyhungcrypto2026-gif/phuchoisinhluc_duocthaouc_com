import { AppError } from "../../../kernel/errors";
import type { ImageFile } from "../../../kernel/image";
import type { ImageReader, MediaRepository } from "./ports";

const PATH = "/api/media/";
/** Ảnh không còn dùng được giữ thêm một tuần, phòng khi người soạn chưa kịp lưu bài. */
const KEEP_UNUSED_MS = 7 * 86_400_000;

export class MediaService {
  constructor(
    private readonly repository: MediaRepository,
    private readonly reader: ImageReader,
  ) {}

  /** Trả về đường dẫn của ảnh. */
  async add(image: ImageFile, { byAi = false } = {}): Promise<string> {
    const id = `${byAi ? "ai-" : ""}${crypto.randomUUID()}`;
    await this.repository.add(id, image);
    return PATH + id;
  }

  async get(id: string): Promise<ImageFile> {
    const image = await this.repository.find(id);
    if (!image) throw new AppError("not_found", "Không tìm thấy ảnh này.");
    return image;
  }

  readFromWeb(url: string) {
    return this.reader.read(url);
  }

  /** Xoá ảnh cũ mà không nội dung nào nhắc tới. contents là toàn bộ nội dung có thể chứa ảnh. */
  async removeUnused(contents: string[]) {
    const old = await this.repository.listBefore(new Date(Date.now() - KEEP_UNUSED_MS).toISOString());
    if (!old.length) return;
    const text = contents.join("\n");
    await this.repository.remove(old.filter((id) => !text.includes(id)));
  }
}
