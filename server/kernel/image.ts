/** Ảnh dạng base64, không kèm phần "data:". */
export type ImageFile = { type: string; data: string };

const SIGNATURES: [string, string][] = [["/9j/", "image/jpeg"], ["iVBOR", "image/png"], ["UklGR", "image/webp"]];

/** Nhận loại ảnh từ những byte đầu, vì có mô hình không nói rõ loại ảnh trả về. */
export function imageFile(data: string): ImageFile | null {
  const type = SIGNATURES.find(([start]) => data.startsWith(start))?.[1];
  return type ? { type, data } : null;
}

type NativeBase64 = { fromBase64?(value: string): Uint8Array<ArrayBuffer> };
export const decodeBase64 = (value: string): Uint8Array<ArrayBuffer> => (Uint8Array as NativeBase64).fromBase64?.(value) ?? Uint8Array.from(atob(value), (character) => character.charCodeAt(0));

const CHUNK = 0x8000;
export function encodeBase64(bytes: Uint8Array): string {
  let text = "";
  for (let start = 0; start < bytes.length; start += CHUNK) text += String.fromCharCode(...bytes.subarray(start, start + CHUNK));
  return btoa(text);
}
