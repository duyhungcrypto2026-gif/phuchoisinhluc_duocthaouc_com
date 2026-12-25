import { AppError } from "../../../kernel/errors";
import type { ImageReader } from "../application/ports";

const MAX_BYTES = 15 * 1024 * 1024;
const MAX_REDIRECTS = 5;
const TIMEOUT_MS = 20_000;

/** Link chia sẻ của Google Drive và Google Hình ảnh trỏ tới một trang web, không phải tệp ảnh. */
export function directImageUrl(link: string): string {
  const url = new URL(link);
  if (url.hostname === "drive.google.com" || url.hostname === "docs.google.com") {
    const id = /\/d\/([\w-]+)/.exec(url.pathname)?.[1] ?? url.searchParams.get("id");
    if (id) return `https://drive.google.com/thumbnail?id=${encodeURIComponent(id)}&sz=w1600`;
  }
  if (/^(?:www\.)?google\.[a-z.]+$/.test(url.hostname)) {
    const original = url.searchParams.get("imgurl");
    if (original && URL.canParse(original)) return original;
  }
  return link;
}

/** Chặn địa chỉ IP và tên miền nội bộ, để không ai dùng máy chủ này dò mạng bên trong. */
const isPublic = ({ protocol, hostname, port }: URL) => protocol === "https:" && !port && /\.[a-z][a-z\d-]+$/i.test(hostname) && !/\.(?:local|internal|localhost|lan|home|corp)$/i.test(hostname);

export class WebImageReader implements ImageReader {
  async read(link: string) {
    let url = new URL(directImageUrl(link));
    for (let step = 0; step <= MAX_REDIRECTS; step += 1) {
      if (!isPublic(url)) throw new AppError("invalid", "Chỉ nhận link ảnh công khai, bắt đầu bằng https://.");
      const response = await fetch(url.href, { redirect: "manual", signal: AbortSignal.timeout(TIMEOUT_MS), headers: { Accept: "image/webp,image/png,image/jpeg,image/*;q=0.8" } }).catch(() => null);
      const location = response?.headers.get("location");
      if (response && response.status >= 300 && response.status < 400 && location) {
        url = new URL(location, url);
        continue;
      }
      if (!response?.ok) throw new AppError("invalid", "Không mở được link này. Nếu ảnh ở Google Drive, hãy chia sẻ ở chế độ Bất kỳ ai có đường liên kết.");
      const type = response.headers.get("content-type") ?? "";
      if (!/^image\/(?!svg)/.test(type)) throw new AppError("invalid", "Link này không trỏ thẳng tới một ảnh. Hãy bấm chuột phải vào ảnh, chọn Sao chép địa chỉ hình ảnh rồi dán lại.");
      if (Number(response.headers.get("content-length") ?? 0) > MAX_BYTES) throw new AppError("invalid", "Ảnh quá lớn, tối đa 15 MB.");
      return { type, body: response.body as ReadableStream<Uint8Array<ArrayBuffer>> | null };
    }
    throw new AppError("invalid", "Link này chuyển hướng quá nhiều lần.");
  }
}
