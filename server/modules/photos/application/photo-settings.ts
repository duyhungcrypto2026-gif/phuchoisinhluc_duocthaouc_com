import { photoProviderSchema, type PhotoProviderId, type PhotoSettings } from "../../../../shared/contracts";
import { AppError } from "../../../kernel/errors";
import type { SecretBox } from "../../../kernel/secret-box";
import { driveScript } from "./drive-script";
import type { Drive, DriveConnection, PhotoLibrary, PhotoLibraryFactory, PhotoSettingsRepository } from "./ports";

const DRIVE = "drive";
type StoredKey = { sealed: string; ending: string };
/** url còn trống nghĩa là đã tạo đoạn mã nhưng chưa dán link về. */
type StoredDrive = { sealed: string; folderName: string | null };
type DriveSecrets = { folderId: string; secret: string; url: string | null };

const folderIdOf = (link: string) => /^https:\/\/drive\.google\.com\/.*\/folders\/([\w-]{10,})/.exec(link)?.[1];

/** Khoá của các kho ảnh và kết nối tới Google Drive. */
export class PhotoSettingsService {
  constructor(
    private readonly repository: PhotoSettingsRepository,
    private readonly secrets: SecretBox,
    private readonly factory: PhotoLibraryFactory,
    private readonly driveClient: Drive,
  ) {}

  async get(): Promise<PhotoSettings> {
    const stored = await this.repository.all();
    const drive = read<StoredDrive>(stored, DRIVE);
    return {
      providers: await Promise.all(photoProviderSchema.options.map(async (id) => ({ id, ready: Boolean(await this.keyOf(id, stored)), keyEnding: read<StoredKey>(stored, id)?.ending ?? null }))),
      drive: { folderName: (await this.drive(stored)) ? (drive?.folderName ?? null) : null, waiting: Boolean(drive && !drive.folderName) },
    };
  }

  /** Thử khoá bằng một lượt tìm thật trước khi lưu. */
  async setKey(id: PhotoProviderId, key: string) {
    await this.factory.create(id, key).search("rice", { page: 1, vietnamese: false });
    await this.repository.set(id, JSON.stringify({ sealed: await this.secrets.lock(key), ending: key.slice(-4) } satisfies StoredKey));
  }

  removeKey(id: PhotoProviderId) {
    return this.repository.remove(id);
  }

  /** Tạo đoạn mã để dán vào Apps Script. Mỗi lần tạo là một khoá bí mật mới, đoạn mã cũ hết tác dụng. */
  async createDriveScript(folderLink: string): Promise<string> {
    const folderId = folderIdOf(folderLink);
    if (!folderId) throw new AppError("invalid", "Link thư mục chưa đúng.", { folder: "Mở thư mục trong Google Drive rồi chép địa chỉ, dạng https://drive.google.com/drive/folders/..." });
    const secret = `${crypto.randomUUID()}${crypto.randomUUID()}`.replaceAll("-", "");
    await this.saveDrive({ folderId, secret, url: null }, null);
    return driveScript(folderId, secret);
  }

  async connectDrive(url: string) {
    const stored = await this.repository.all();
    const secrets = await this.driveSecrets(stored);
    if (!secrets) throw new AppError("conflict", "Hãy tạo đoạn mã trước, rồi dán link nhận được.");
    const folderName = await this.driveClient.folderName({ url, secret: secrets.secret });
    await this.saveDrive({ ...secrets, url }, folderName);
  }

  removeDrive() {
    return this.repository.remove(DRIVE);
  }

  /** Các kho ảnh đã có khoá. */
  async libraries(): Promise<PhotoLibrary[]> {
    const stored = await this.repository.all();
    const keys = await Promise.all(photoProviderSchema.options.map(async (id) => ({ id, key: await this.keyOf(id, stored) })));
    return keys.flatMap(({ id, key }) => (key ? [this.factory.create(id, key)] : []));
  }

  async drive(known?: Map<string, string>): Promise<DriveConnection | null> {
    const secrets = await this.driveSecrets(known ?? (await this.repository.all()));
    return secrets?.url ? { url: secrets.url, secret: secrets.secret } : null;
  }

  private async saveDrive(secrets: DriveSecrets, folderName: string | null) {
    await this.repository.set(DRIVE, JSON.stringify({ sealed: await this.secrets.lock(JSON.stringify(secrets)), folderName } satisfies StoredDrive));
  }

  private async driveSecrets(stored: Map<string, string>): Promise<DriveSecrets | null> {
    const drive = read<StoredDrive>(stored, DRIVE);
    const opened = drive && (await this.secrets.open(drive.sealed));
    return opened ? (JSON.parse(opened) as DriveSecrets) : null;
  }

  private async keyOf(id: PhotoProviderId, stored: Map<string, string>) {
    const saved = read<StoredKey>(stored, id);
    return saved ? this.secrets.open(saved.sealed) : null;
  }
}

function read<Value>(stored: Map<string, string>, key: string): Value | undefined {
  const value = stored.get(key);
  return value ? (JSON.parse(value) as Value) : undefined;
}
