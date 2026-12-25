import type { ArticleImageUpload } from "../../../shared/contracts";

const WIDTH = 1200;
const HEIGHT = 675;
const QUALITY = 0.82;

/** Cắt giữa theo tỉ lệ 16:9 và nén ngay trên máy người dùng, để ảnh nhẹ và không mang theo vị trí chụp. */
export async function prepareImage(file: File): Promise<ArticleImageUpload> {
  const picture = await createImageBitmap(file).catch(() => {
    throw new Error("Không đọc được ảnh này. Hãy chọn ảnh JPG, PNG hoặc WebP.");
  });
  const canvas = document.createElement("canvas");
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const scale = Math.max(WIDTH / picture.width, HEIGHT / picture.height);
  const [width, height] = [picture.width * scale, picture.height * scale];
  const context = canvas.getContext("2d")!;
  // Ảnh lưu dạng JPEG không có nền trong suốt.
  context.fillStyle = "#fff";
  context.fillRect(0, 0, WIDTH, HEIGHT);
  context.drawImage(picture, (WIDTH - width) / 2, (HEIGHT - height) / 2, width, height);
  // Trình duyệt không nén được WebP (Safari) sẽ trả về PNG rất nặng, khi đó dùng JPEG.
  const webp = canvas.toDataURL("image/webp", QUALITY);
  const url = webp.startsWith("data:image/webp") ? webp : canvas.toDataURL("image/jpeg", QUALITY);
  return { type: url.startsWith("data:image/webp") ? "image/webp" : "image/jpeg", data: url.slice(url.indexOf(",") + 1) };
}
