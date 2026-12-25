import { AppError } from "../../../kernel/errors";
import { encodeBase64, imageFile } from "../../../kernel/image";
import type { PhotoDownloader } from "../application/ports";

const TIMEOUT_MS = 20_000;
const MAX_BYTES = 10 * 1024 * 1024;
const HOSTS = new Set(["images.pexels.com", "pixabay.com", "cdn.pixabay.com"]);

export const photoDownloader: PhotoDownloader = {
  async download(url) {
    if (!HOSTS.has(new URL(url).hostname)) throw new AppError("invalid", "Ảnh không đến từ kho ảnh đã cho phép.");
    const response = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) }).catch(() => null);
    const bytes = response?.ok && Number(response.headers.get("content-length") ?? 0) <= MAX_BYTES ? new Uint8Array(await response.arrayBuffer()) : null;
    const image = bytes && imageFile(encodeBase64(bytes));
    // Link ảnh của Pixabay chỉ sống khoảng một ngày; bản lâu dài nằm trong Drive.
    if (!image) throw new AppError("unavailable", "Không tải được ảnh này nữa. Hãy bấm Tìm ảnh khác.");
    return image;
  },
};
