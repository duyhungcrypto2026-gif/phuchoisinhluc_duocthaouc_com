import type { ImageUpload } from "../../../shared/contracts";
import type { AdminApi } from "../../shared/api";

/** cover: ảnh đầu bài, cắt đúng 16:9. product: khung vuông, giữ trọn sản phẩm trên nền trắng. inline: giữ nguyên tỉ lệ. */
export type ImageShape = "cover" | "product" | "inline";

const QUALITY = 0.82;
const MAX_INLINE = 1400;
const FRAMES = { cover: { width: 1200, height: 675, fit: Math.max }, product: { width: 1000, height: 1000, fit: Math.min } };

/** Thu nhỏ và nén ngay trên máy người dùng, để ảnh nhẹ và không mang theo vị trí chụp. */
async function prepareImage(file: Blob, shape: ImageShape, maxInline = MAX_INLINE): Promise<ImageUpload> {
  const picture = await createImageBitmap(file).catch(() => {
    throw new Error("Không đọc được ảnh này. Hãy chọn ảnh JPG, PNG hoặc WebP.");
  });
  const frame = shape === "inline" ? null : FRAMES[shape];
  const scale = frame ? frame.fit(frame.width / picture.width, frame.height / picture.height) : Math.min(1, maxInline / Math.max(picture.width, picture.height));
  const [width, height] = [picture.width * scale, picture.height * scale];
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(frame?.width ?? width);
  canvas.height = Math.round(frame?.height ?? height);
  const context = canvas.getContext("2d")!;
  // Ảnh lưu dạng JPEG không có nền trong suốt.
  context.fillStyle = "#fff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(picture, (canvas.width - width) / 2, (canvas.height - height) / 2, width, height);
  // Trình duyệt không nén được WebP (Safari) sẽ trả về PNG rất nặng, khi đó dùng JPEG.
  const webp = canvas.toDataURL("image/webp", QUALITY);
  const url = webp.startsWith("data:image/webp") ? webp : canvas.toDataURL("image/jpeg", QUALITY);
  return { type: url.startsWith("data:image/webp") ? "image/webp" : "image/jpeg", data: url.slice(url.indexOf(",") + 1) };
}

/** Bản thu nhỏ để gửi cho AI. */
export const shrinkImage = (file: Blob, maxSize: number) => prepareImage(file, "inline", maxSize);

export const uploadFile = async (api: AdminApi, file: Blob, shape: ImageShape) => (await api.uploadImage(await prepareImage(file, shape))).image;

function readDataUrl(url: string): Blob {
  const [head = "", data = ""] = url.split(",");
  return new Blob([Uint8Array.from(atob(data), (character) => character.charCodeAt(0))], { type: /^data:([^;]+)/.exec(head)?.[1] });
}

/** Lấy ảnh từ link (kể cả link chia sẻ Google Drive) rồi lưu vào kho ảnh của trang. */
export const uploadFromLink = async (api: AdminApi, url: string, shape: ImageShape) => uploadFile(api, url.startsWith("data:image/") ? readDataUrl(url) : await api.readImageLink(url), shape);
