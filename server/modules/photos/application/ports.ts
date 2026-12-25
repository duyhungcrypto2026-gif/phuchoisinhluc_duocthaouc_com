import type { ManagedArticle, PhotoProviderId } from "../../../../shared/contracts";
import type { ImageFile } from "../../../kernel/image";

export type FoundPhoto = { provider: PhotoProviderId; id: string; author: string; pageUrl: string; imageUrl: string; previewUrl: string; alt: string };
export type StoredPhoto = Omit<FoundPhoto, "previewUrl"> & { slot: string; /** Dạng data:image/...;base64, */ preview: string; driveId: string | null; redesign: string | null };
export type PhotoSlot = { key: string; label: string; query: string; page: number };

export interface PhotoLibrary {
  /** vietnamese: câu tìm bằng tiếng Việt, dùng khi không có AI dịch sang từ khoá tiếng Anh. */
  search(query: string, options: { page: number; vietnamese: boolean }): Promise<FoundPhoto[]>;
}
export interface PhotoLibraryFactory {
  create(id: PhotoProviderId, key: string): PhotoLibrary;
}

export interface PhotoRepository {
  slots(articleSlug: string): Promise<PhotoSlot[]>;
  photos(articleSlug: string): Promise<StoredPhoto[]>;
  find(id: string): Promise<(StoredPhoto & { articleSlug: string }) | null>;
  /** Thay toàn bộ ảnh của một vị trí. */
  replaceSlot(articleSlug: string, position: number, slot: PhotoSlot, photos: StoredPhoto[]): Promise<void>;
  removeSlotsExcept(articleSlug: string, keys: string[]): Promise<void>;
  setRedesign(id: string, image: string): Promise<void>;
  redesigns(): Promise<string[]>;
  /** Xoá dữ liệu ảnh của những bài không còn. */
  keepArticles(slugs: string[]): Promise<void>;
}

export interface PhotoSettingsRepository {
  all(): Promise<Map<string, string>>;
  set(key: string, value: string): Promise<void>;
  remove(key: string): Promise<void>;
}

export type DriveConnection = { url: string; secret: string };
export type DriveFile = { path: string; name: string } & ({ url: string; previewUrl: string } | { image: ImageFile });
/** Kho ảnh trên Google Drive của chủ trang, qua đoạn mã Apps Script họ tự cài. */
export interface Drive {
  folderName(connection: DriveConnection): Promise<string>;
  /** ledger: bảng nguồn ảnh dạng CSV, ghi đè mỗi lần. Tệp không lưu được thì trả về null. */
  save(connection: DriveConnection, folder: string, files: DriveFile[], ledger?: string): Promise<({ id: string; preview: ImageFile | null } | null)[]>;
  read(connection: DriveConnection, id: string): Promise<ImageFile>;
}

export interface PhotoDownloader {
  download(url: string): Promise<ImageFile>;
}

export interface ArticleSource {
  /** Cả bài nháp. */
  get(slug: string): Promise<Pick<ManagedArticle, "slug" | "title" | "summary" | "body">>;
}
export interface ImageStore {
  add(image: ImageFile, options: { byAi: boolean }): Promise<string>;
}
