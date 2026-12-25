import { AppError } from "../../../kernel/errors";
import { imageFile, type ImageFile } from "../../../kernel/image";
import type { Drive, DriveConnection, DriveFile } from "../application/ports";

const TIMEOUT_MS = 120_000;
const RECONNECT = "Hãy làm lại phần nối Google Drive ở tab Kho ảnh.";

async function call<Result>({ url, secret }: DriveConnection, request: Record<string, unknown>): Promise<Result> {
  const response = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...request, secret }), signal: AbortSignal.timeout(TIMEOUT_MS) }).catch(() => null);
  // Triển khai sai quyền thì Google trả về một trang đăng nhập thay vì JSON.
  const answer = (await response?.json().catch(() => null)) as (Result & { error?: string }) | null | undefined;
  if (!answer) throw new AppError("unavailable", `Không gọi được đoạn mã Google Drive. Khi triển khai, mục Ai có quyền truy cập cần chọn Bất kỳ ai. ${RECONNECT}`);
  if (!answer.error) return answer;
  console.error(`Đoạn mã Drive báo lỗi: ${answer.error.slice(0, 200)}`);
  if (answer.error === "secret") throw new AppError("unavailable", `Khoá trong đoạn mã không khớp, có thể đoạn mã đang chạy là bản cũ. ${RECONNECT}`);
  throw new AppError("unavailable", `Google Drive chưa làm được việc này. Hãy kiểm tra thư mục còn đó và tài khoản cài đoạn mã được sửa thư mục. ${RECONNECT}`);
}

const toRequest = (file: DriveFile) => ("image" in file ? { path: file.path, name: file.name, type: file.image.type, data: file.image.data } : file);

export const appsScriptDrive: Drive = {
  async folderName(connection) {
    return (await call<{ folder: string }>(connection, { action: "check" })).folder;
  },
  async save(connection, folder, files, ledger) {
    const answer = await call<{ files: ({ id: string; preview: string | null } | null)[] }>(connection, { action: "save", folder, files: files.map(toRequest), ledger });
    return answer.files.map((file) => file && { id: file.id, preview: file.preview ? imageFile(file.preview) : null });
  },
  async read(connection, id): Promise<ImageFile> {
    const image = imageFile((await call<{ data: string }>(connection, { action: "read", id })).data);
    if (!image) throw new AppError("unavailable", "Tệp trong Drive không phải ảnh đọc được.");
    return image;
  },
};
