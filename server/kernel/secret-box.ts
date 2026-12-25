import { AppError } from "./errors";
import { decodeBase64, encodeBase64 } from "./image";

/** Mã hoá khoá API trước khi lưu. */
export interface SecretBox {
  lock(text: string): Promise<string>;
  /** Trả về null khi không mở được, thường vì ADMIN_TOKEN đã đổi. */
  open(sealed: string): Promise<string | null>;
}

const IV_BYTES = 12;
const encoder = new TextEncoder();

/** AES-GCM với khoá suy ra từ ADMIN_TOKEN. Có được bản sao cơ sở dữ liệu cũng không đọc được khoá API. */
export class AesSecretBox implements SecretBox {
  constructor(private readonly secret: string | undefined) {}

  async lock(text: string) {
    const key = await this.key();
    if (!key) throw new AppError("unavailable", "Cần có ADMIN_TOKEN trên máy chủ để lưu khoá API an toàn.");
    const iv = crypto.getRandomValues(new Uint8Array(IV_BYTES));
    const sealed = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, encoder.encode(text));
    return `${encodeBase64(iv)}.${encodeBase64(new Uint8Array(sealed))}`;
  }

  async open(sealed: string) {
    const [iv = "", data = ""] = sealed.split(".");
    const key = await this.key();
    if (!key) return null;
    try {
      return new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: decodeBase64(iv) }, key, decodeBase64(data)));
    } catch {
      return null;
    }
  }

  private async key() {
    if (!this.secret) return null;
    const material = await crypto.subtle.importKey("raw", encoder.encode(this.secret), "HKDF", false, ["deriveKey"]);
    return crypto.subtle.deriveKey({ name: "HKDF", hash: "SHA-256", salt: encoder.encode("phuchoisinhluc"), info: encoder.encode("ai-keys") }, material, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
  }
}
