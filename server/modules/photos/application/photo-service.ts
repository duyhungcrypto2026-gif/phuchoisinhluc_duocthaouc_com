import { PHOTO_PROVIDERS } from "../../../../shared/constants";
import type { ArticlePhotos, PhotoSearch } from "../../../../shared/contracts";
import { ILLUSTRATION_STYLE, type Ai } from "../../../kernel/ai";
import { AppError } from "../../../kernel/errors";
import type { ImageFile } from "../../../kernel/image";
import type { PhotoSettingsService } from "./photo-settings";
import type { ArticleSource, Drive, DriveFile, FoundPhoto, ImageStore, PhotoDownloader, PhotoLibrary, PhotoRepository, PhotoSlot, StoredPhoto } from "./ports";
import { photoPrompt, planSlots, type PlannedSlot } from "./slot-planner";

const PHOTOS_PER_SLOT = 3;
/** Giấy phép không cho gắn người trong ảnh với bệnh tật hay lời khen sản phẩm, nên bỏ ảnh có người. */
const PEOPLE = /\b(?:wom[ae]n|m[ae]n|persons?|people|girls?|boys?|child(?:ren)?|kids?|bab(?:y|ies)|toddlers?|chefs?|lady|ladies|portrait|famil(?:y|ies)|couple|patients?|doctors?|nurses?)\b|phụ nữ|đàn ông|người|trẻ em|em bé|cô gái|gia đình|bác sĩ/iu;

const dataUrl = ({ type, data }: ImageFile) => `data:${type};base64,${data}`;
/** Drive không nhận dấu gạch chéo trong đường dẫn của đoạn mã, và tên quá dài khó đọc. */
const folderNameOf = (text: string) => text.replace(/[\\/]+/g, "-").replace(/\s+/g, " ").trim().slice(0, 120);
const pathOf = (position: number, label: string) => `${position} ${folderNameOf(label)}`;
/** Ô bắt đầu bằng các dấu này bị bảng tính hiểu là công thức. */
const csvCell = (value: string) => `"${value.replace(/^(?=[=+\-@])/, "'").replaceAll('"', '""')}"`;

/** Tìm ảnh miễn phí cho từng vị trí trong bài, lưu vào Google Drive, và thiết kế lại ảnh bằng AI. */
export class PhotoService {
  constructor(
    private readonly repository: PhotoRepository,
    private readonly settings: PhotoSettingsService,
    private readonly articles: ArticleSource,
    private readonly driveClient: Drive,
    private readonly downloader: PhotoDownloader,
    private readonly images: ImageStore,
    private readonly connect: () => Promise<Ai | undefined>,
  ) {}

  async forArticle(slug: string): Promise<ArticlePhotos> {
    const [settings, slots, photos, ai] = await Promise.all([this.settings.get(), this.repository.slots(slug), this.repository.photos(slug), this.connect()]);
    return {
      ready: settings.providers.some((provider) => provider.ready),
      driveFolder: settings.drive.folderName,
      redrawSize: ai?.maxRedrawSize ?? 0,
      slots: slots.map(({ key, label, query }) => ({
        key,
        label,
        query,
        photos: photos.filter((photo) => photo.slot === key).map(({ id, provider, author, pageUrl, preview, driveId, redesign }) => ({ id, provider, author, pageUrl, preview, redesign, inDrive: Boolean(driveId) })),
      })),
    };
  }

  /** Không nêu vị trí thì tìm cho cả bài. Tìm lại cùng từ khoá sẽ lấy trang kết quả kế tiếp. */
  async search(slug: string, { slot, query }: PhotoSearch): Promise<ArticlePhotos & { notice: string }> {
    const [article, libraries, slots, stored] = await Promise.all([this.articles.get(slug), this.settings.libraries(), this.repository.slots(slug), this.repository.photos(slug)]);
    if (!libraries.length) throw new AppError("unavailable", "Chưa có khoá của kho ảnh nào. Hãy nhập ở tab Kho ảnh.");
    let planned: PlannedSlot[];
    if (slot) {
      const current = slots.find(({ key }) => key === slot);
      if (!current) throw new AppError("not_found", "Không còn vị trí ảnh này. Hãy tìm lại cho cả bài.");
      const wanted = query || current.query;
      planned = [{ ...current, query: wanted, vietnamese: isVietnamese(wanted) }];
    } else planned = await this.plan(article);

    const seen = new Set(stored.map((photo) => photo.pageUrl));
    const results: { slot: PhotoSlot; position: number; found: FoundPhoto[] }[] = [];
    for (const [index, plan] of planned.entries()) {
      const position = slot ? slots.findIndex(({ key }) => key === slot) : index;
      const before = slots.find(({ key }) => key === plan.key);
      const page = before?.query === plan.query ? before.page + 1 : 1;
      // Đổi thứ tự kho ảnh theo vị trí, để ảnh trong bài không cùng một nguồn.
      const found = await this.collect([...libraries.slice(index % libraries.length), ...libraries.slice(0, index % libraries.length)], plan, page, seen);
      results.push({ slot: { key: plan.key, label: plan.label, query: plan.query, page: found.length ? page : 0 }, position, found });
    }
    if (!results.some(({ found }) => found.length)) throw new AppError("not_found", "Không tìm thấy ảnh phù hợp. Hãy thử từ khoá khác, tiếng Anh thường cho nhiều kết quả hơn.");

    const all = results.flatMap(({ slot: place, position, found }) => found.map((photo) => ({ photo, place, position })));
    const { saved, notice } = await this.keep(article.title, all, slot ? stored.filter((photo) => photo.slot !== slot) : []);
    if (!slot) await this.repository.removeSlotsExcept(slug, planned.map(({ key }) => key));
    for (const { slot: place, position, found } of results) {
      // Tìm không ra ảnh mới thì giữ ảnh cũ.
      if (!found.length && slots.some(({ key }) => key === place.key)) continue;
      await this.repository.replaceSlot(slug, position, place, saved.filter((photo) => photo.slot === place.key));
    }
    return { ...(await this.forArticle(slug)), notice };
  }

  /** Chạy sau khi AI viết xong một bài. Chưa nối kho ảnh và Drive thì bỏ qua; lỗi ở đây không làm hỏng bài. */
  async searchForNewArticle(slug: string) {
    try {
      if ((await this.settings.drive()) && (await this.settings.libraries()).length) await this.search(slug, {});
    } catch (error) {
      console.error(error);
    }
  }

  /** Bản lớn của ảnh, lấy từ Drive nếu đã lưu ở đó. */
  async file(id: string): Promise<ImageFile> {
    const photo = await this.require(id);
    const drive = photo.driveId ? await this.settings.drive() : null;
    if (drive) {
      const file = await this.driveClient.read(drive, photo.driveId!).catch(() => null);
      if (file) return file;
    }
    return this.downloader.download(photo.imageUrl);
  }

  /** image: ảnh gốc đã được trình duyệt thu nhỏ theo redrawSize. */
  async redesign(id: string, image: ImageFile): Promise<ArticlePhotos> {
    const [photo, ai] = await Promise.all([this.require(id), this.connect()]);
    if (!ai) throw new AppError("unavailable", "Chưa có AI để thiết kế lại ảnh. Hãy xem tab Model AI.");
    const drawn = await ai.redraw(`Create a new original illustration inspired by this photo. Keep the main subject recognisable, but change the arrangement, background, props and viewpoint so it is clearly a different picture. ${ILLUSTRATION_STYLE}`, image);
    await this.repository.setRedesign(id, await this.images.add(drawn, { byAi: true }));
    await this.archive(photo, drawn);
    return this.forArticle(photo.articleSlug);
  }

  imageReferences() {
    return this.repository.redesigns();
  }

  keepArticles(slugs: string[]) {
    return this.repository.keepArticles(slugs);
  }

  private async plan(article: Awaited<ReturnType<ArticleSource["get"]>>) {
    const ai = await this.connect();
    const answer = ai ? await ai.write(photoPrompt(article)).catch(() => null) : null;
    return planSlots(article, answer);
  }

  private async collect(libraries: PhotoLibrary[], { query, vietnamese }: PlannedSlot, page: number, seen: Set<string>) {
    const chosen: FoundPhoto[] = [];
    let problem: unknown;
    for (const library of libraries) {
      try {
        for (const photo of await library.search(query, { page, vietnamese })) {
          if (chosen.length === PHOTOS_PER_SLOT) break;
          if (seen.has(photo.pageUrl) || PEOPLE.test(photo.alt)) continue;
          seen.add(photo.pageUrl);
          chosen.push(photo);
        }
      } catch (error) {
        problem = error;
      }
      if (chosen.length === PHOTOS_PER_SLOT) break;
    }
    if (!chosen.length && problem) throw problem;
    return chosen;
  }

  /** Lưu bản lớn vào Drive và lấy bản xem trước. Drive hỏng thì vẫn giữ ảnh để chọn, kèm lời nhắc. */
  private async keep(title: string, items: { photo: FoundPhoto; place: PhotoSlot; position: number }[], others: StoredPhoto[]) {
    const drive = await this.settings.drive();
    let files: Awaited<ReturnType<Drive["save"]>> = [];
    let notice = drive ? "" : "Chưa nối Google Drive nên ảnh chưa được lưu vào Drive. Hãy nối ở tab Kho ảnh.";
    if (drive) {
      const wanted: DriveFile[] = items.map(({ photo, place, position }) => ({ path: pathOf(position, place.label), name: `${photo.provider}-${photo.id}.jpg`, url: photo.imageUrl, previewUrl: photo.previewUrl }));
      try {
        files = await this.driveClient.save(drive, folderNameOf(title), wanted, ledgerOf([...others, ...items.map(({ photo }) => photo)]));
        const missing = files.filter((file) => !file).length;
        if (missing) notice = `${missing} ảnh chưa lưu được vào Drive.`;
      } catch (error) {
        notice = `Đã tìm được ảnh nhưng chưa lưu vào Drive. ${error instanceof AppError ? error.message : ""}`.trim();
      }
    }
    const saved = await Promise.all(
      items.map(async ({ photo: { previewUrl, ...photo }, place }, index): Promise<StoredPhoto[]> => {
        const file = files[index];
        const preview = file?.preview ?? (await this.downloader.download(previewUrl).catch(() => null));
        return preview ? [{ ...photo, id: crypto.randomUUID(), slot: place.key, preview: dataUrl(preview), driveId: file?.id ?? null, redesign: null }] : [];
      }),
    );
    return { saved: saved.flat(), notice };
  }

  /** Bản AI cũng được cất vào Drive cạnh ảnh gốc. Không cất được thì ảnh vẫn dùng được trên trang. */
  private async archive(photo: StoredPhoto & { articleSlug: string }, image: ImageFile) {
    try {
      const drive = await this.settings.drive();
      if (!drive) return;
      const [article, slots] = await Promise.all([this.articles.get(photo.articleSlug), this.repository.slots(photo.articleSlug)]);
      const position = slots.findIndex(({ key }) => key === photo.slot);
      if (position < 0) return;
      const name = `ai-${photo.id.slice(0, 8)}-${Date.now()}.${image.type.split("/")[1]}`;
      await this.driveClient.save(drive, folderNameOf(article.title), [{ path: pathOf(position, slots[position]!.label), name, image }]);
    } catch (error) {
      console.error(error);
    }
  }

  private async require(id: string) {
    const photo = await this.repository.find(id);
    if (!photo) throw new AppError("not_found", "Ảnh này không còn trong danh sách. Hãy tìm lại.");
    return photo;
  }
}

const isVietnamese = (query: string) => /[^\x20-\x7e]/.test(query);

function ledgerOf(photos: Pick<StoredPhoto, "provider" | "author" | "pageUrl">[]) {
  const rows = photos.map(({ provider, author, pageUrl }) => [PHOTO_PROVIDERS[provider].name, author, pageUrl, PHOTO_PROVIDERS[provider].license, new Date().toISOString().slice(0, 10)]);
  return `\ufeff${[["Kho ảnh", "Tác giả", "Link gốc", "Giấy phép", "Ngày lấy"], ...rows].map((row) => row.map(csvCell).join(",")).join("\r\n")}\r\n`;
}
