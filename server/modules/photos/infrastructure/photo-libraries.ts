import { PHOTO_PROVIDERS } from "../../../../shared/constants";
import type { PhotoProviderId } from "../../../../shared/contracts";
import { AppError } from "../../../kernel/errors";
import type { FoundPhoto, PhotoLibrary, PhotoLibraryFactory } from "../application/ports";

const TIMEOUT_MS = 20_000;
/** Lấy dư để còn đủ sau khi bỏ ảnh có người. */
const PER_PAGE = "15";

/** Khoá của Pixabay nằm trong địa chỉ, nên không ghi địa chỉ vào log hay câu báo lỗi. */
async function getJson<Result>(id: PhotoProviderId, url: string, headers: Record<string, string> = {}): Promise<Result> {
  const { name } = PHOTO_PROVIDERS[id];
  const response = await fetch(url, { headers, signal: AbortSignal.timeout(TIMEOUT_MS) }).catch(() => null);
  if (response?.ok) return (await response.json()) as Result;
  if (response) console.error(`${name} trả về mã ${response.status}`);
  if (response?.status === 429) throw new AppError("unavailable", `${name} báo đã hết lượt tìm. Hãy thử lại sau một giờ.`);
  if (response && [400, 401, 403].includes(response.status)) throw new AppError("unavailable", `${name} không nhận khoá này. Hãy kiểm tra lại khoá.`);
  throw new AppError("unavailable", `${name} chưa trả lời. Hãy thử lại sau ít phút.`);
}

type PexelsPhoto = { id: number; url: string; photographer: string; alt: string | null; src: { large2x: string; medium: string } };
class Pexels implements PhotoLibrary {
  constructor(private readonly key: string) {}

  async search(query: string, { page, vietnamese }: { page: number; vietnamese: boolean }): Promise<FoundPhoto[]> {
    const params = new URLSearchParams({ query, page: String(page), per_page: PER_PAGE, orientation: "landscape", ...(vietnamese ? { locale: "vi-VN" } : {}) });
    const { photos = [] } = await getJson<{ photos?: PexelsPhoto[] }>("pexels", `https://api.pexels.com/v1/search?${params}`, { Authorization: this.key });
    return photos.map(({ id, url, photographer, alt, src }) => ({ provider: "pexels", id: String(id), author: photographer, pageUrl: url, imageUrl: src.large2x, previewUrl: src.medium, alt: alt ?? "" }));
  }
}

type PixabayPhoto = { id: number; pageURL: string; user: string; tags: string; webformatURL: string; largeImageURL: string };
class Pixabay implements PhotoLibrary {
  constructor(private readonly key: string) {}

  async search(query: string, { page, vietnamese }: { page: number; vietnamese: boolean }): Promise<FoundPhoto[]> {
    const params = new URLSearchParams({ key: this.key, q: query.slice(0, 100), page: String(page), per_page: PER_PAGE, image_type: "photo", orientation: "horizontal", safesearch: "true", lang: vietnamese ? "vi" : "en" });
    const { hits = [] } = await getJson<{ hits?: PixabayPhoto[] }>("pixabay", `https://pixabay.com/api/?${params}`);
    return hits.map(({ id, pageURL, user, tags, webformatURL, largeImageURL }) => ({ provider: "pixabay", id: String(id), author: user, pageUrl: pageURL, imageUrl: largeImageURL, previewUrl: webformatURL.replace("_640", "_340"), alt: tags }));
  }
}

const LIBRARIES = { pexels: Pexels, pixabay: Pixabay };
export const photoLibraries: PhotoLibraryFactory = { create: (id, key) => new LIBRARIES[id](key) };
