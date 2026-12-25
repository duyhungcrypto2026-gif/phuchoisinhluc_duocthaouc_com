import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { PHOTO_PROVIDERS } from "../../../shared/constants";
import type { PhotoProviderId, PhotoSettings } from "../../../shared/contracts";
import { RequestError, type AdminApi } from "../../shared/api";
import { button } from "../../shared/ui/button";
import { LoadError, Loading } from "../../shared/ui/Status";

const settingsKey = ["admin", "photo-settings"];
const input = "h-12 w-full rounded-md border border-line bg-white px-4";
const link = "text-forest underline underline-offset-4";
const KEY_STEPS: Record<PhotoProviderId, string> = {
  pexels: "Đăng ký miễn phí, điền tên trang và mục đích dùng ảnh minh hoạ bài viết, rồi chép khoá.",
  pixabay: "Đăng ký miễn phí, mở trang tài liệu API. Khoá nằm ở dòng key trong phần Parameters.",
};

function useKeepSettings() {
  const queryClient = useQueryClient();
  return async (settings: PhotoSettings) => {
    queryClient.setQueryData(settingsKey, settings);
    await queryClient.invalidateQueries({ queryKey: ["admin", "photos"] });
  };
}

/** Khoá của kho ảnh miễn phí và kết nối tới Google Drive. */
export function PhotoSettingsPanel({ api }: { api: AdminApi }) {
  const query = useQuery({ queryKey: settingsKey, queryFn: api.photoSettings });
  if (query.isPending) return <Loading />;
  if (query.isError && !query.data) return <LoadError error={query.error} onRetry={query.refetch} />;
  return (
    <section className="mt-5 grid max-w-3xl grid-cols-1 gap-10">
      <p>Làm hai bước dưới đây một lần. Sau đó mở một bài viết và bấm Tìm ảnh cho cả bài. Bài mới do AI viết sẽ được tìm ảnh tự động khi đã nối Drive.</p>
      <div>
        <h2 className="text-2xl">1. Khoá kho ảnh</h2>
        <p className="mt-1 text-muted">Cần ít nhất một khoá. Có cả hai thì ảnh đa dạng hơn. Khoá được mã hoá trước khi lưu và không hiện lại.</p>
        <ul className="mt-3 divide-y divide-line border-y border-line">
          {query.data.providers.map((status) => (
            <ProviderKey key={status.id} api={api} status={status} />
          ))}
        </ul>
      </div>
      <DriveSetup api={api} drive={query.data.drive} />
    </section>
  );
}

function ProviderKey({ api, status }: { api: AdminApi; status: PhotoSettings["providers"][number] }) {
  const { name, keyUrl } = PHOTO_PROVIDERS[status.id];
  const keep = useKeepSettings();
  const save = useMutation({ mutationFn: (key: string) => api.setPhotoKey(status.id, key), onSuccess: keep });
  const remove = useMutation({ mutationFn: () => api.removePhotoKey(status.id), onSuccess: keep });
  const error = save.error ?? remove.error;
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    save.mutate(String(new FormData(form).get("key")).trim(), { onSuccess: () => form.reset() });
  };
  return (
    <li className="py-5">
      <form onSubmit={submit} className="grid gap-3">
        <div>
          <h3 className="font-bold">{name}</h3>
          <p>{!status.keyEnding ? "Chưa có khoá" : status.ready ? `Đang dùng khoá có đuôi ${status.keyEnding}` : "Khoá cũ không đọc được nữa, hãy nhập lại"}</p>
          <p className="text-muted">
            {KEY_STEPS[status.id]}{" "}
            <a href={keyUrl} target="_blank" rel="noopener noreferrer" className={link}>
              Mở trang lấy khoá
            </a>
          </p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <input name="key" type="password" autoComplete="new-password" required minLength={10} maxLength={500} aria-label={`Khoá ${name}`} placeholder={status.keyEnding ? "Dán khoá mới để thay" : "Dán khoá"} className={input} />
          <button type="submit" disabled={save.isPending} className={`${button.outline} shrink-0`}>
            {save.isPending ? "Đang thử khoá" : "Lưu khoá"}
          </button>
        </div>
        {error && (
          <p role="alert" className="text-danger">
            {error.message}
          </p>
        )}
        {status.keyEnding && (
          <button type="button" disabled={remove.isPending} onClick={() => window.confirm(`Xoá khoá ${name} khỏi trang?`) && remove.mutate()} className="min-h-11 justify-self-start text-danger underline underline-offset-4">
            Xoá khoá
          </button>
        )}
      </form>
    </li>
  );
}

function DriveSetup({ api, drive }: { api: AdminApi; drive: PhotoSettings["drive"] }) {
  const keep = useKeepSettings();
  const [folder, setFolder] = useState("");
  const [url, setUrl] = useState("");
  const [copied, setCopied] = useState(false);
  const create = useMutation({ mutationFn: () => api.createDriveScript(folder.trim()), onSuccess: () => setCopied(false) });
  const connect = useMutation({ mutationFn: () => api.connectDrive(url.trim()), onSuccess: async (settings) => { create.reset(); await keep(settings); } });
  const remove = useMutation({ mutationFn: api.removeDrive, onSuccess: keep });
  const script = create.data?.script;
  const problem = (error: Error | null) =>
    error && (
      <p role="alert" className="text-danger">
        {(error instanceof RequestError && Object.values(error.fields)[0]) || error.message}
      </p>
    );
  if (drive.folderName && !script)
    return (
      <div className="grid gap-2">
        <h2 className="text-2xl">2. Google Drive</h2>
        <p>Đang lưu ảnh vào thư mục "{drive.folderName}". Mỗi bài có một thư mục con.</p>
        <button type="button" disabled={remove.isPending} onClick={() => window.confirm("Ngắt kết nối Google Drive? Ảnh đã lưu trong Drive vẫn còn.") && remove.mutate()} className="min-h-11 justify-self-start text-danger underline underline-offset-4">
          Ngắt kết nối
        </button>
        {problem(remove.error)}
      </div>
    );
  return (
    <div className="grid grid-cols-1 gap-4">
      <h2 className="text-2xl">2. Google Drive</h2>
      <p>Ảnh được ghi vào Drive qua một đoạn mã nhỏ chạy bằng tài khoản Google của bạn. Đoạn mã chỉ đọc và ghi trong thư mục bạn chọn.</p>
      <div>
        <label htmlFor="drive-folder" className="mb-1 block font-bold">
          Link thư mục Drive
        </label>
        <div className="flex flex-col gap-3 sm:flex-row">
          <input id="drive-folder" inputMode="url" value={folder} placeholder="https://drive.google.com/drive/folders/..." onChange={(event) => setFolder(event.target.value)} className={input} />
          <button type="button" disabled={!folder.trim() || create.isPending} onClick={() => create.mutate()} className={`${button.outline} shrink-0`}>
            Tạo đoạn mã
          </button>
        </div>
        {problem(create.error)}
        {drive.waiting && !script && <p className="mt-2 text-muted">Bạn đã tạo đoạn mã trước đó. Nếu đã triển khai xong, dán link vào ô cuối. Nếu mất đoạn mã, hãy tạo lại.</p>}
      </div>
      {script && (
        <div className="grid grid-cols-1 gap-3">
          <ol className="list-decimal space-y-2 pl-5">
            <li>
              Mở{" "}
              <a href="https://script.google.com/home/projects/create" target="_blank" rel="noopener noreferrer" className={link}>
                Google Apps Script
              </a>{" "}
              bằng tài khoản sở hữu thư mục. Xoá mã có sẵn, dán đoạn mã bên dưới rồi bấm biểu tượng Lưu.
            </li>
            <li>Bấm Triển khai (Deploy), chọn Tùy chọn triển khai mới (New deployment), bấm biểu tượng bánh răng và chọn Ứng dụng web (Web app).</li>
            <li>Mục Thực thi bằng (Execute as) chọn Tôi (Me). Mục Ai có quyền truy cập (Who has access) chọn Bất kỳ ai (Anyone). Đoạn mã chỉ làm việc khi đúng khoá bí mật bên trong.</li>
            <li>Bấm Triển khai rồi Cho phép truy cập (Authorize access). Google sẽ báo ứng dụng chưa được xác minh vì đây là mã của riêng bạn: bấm Nâng cao (Advanced) rồi Đi tới dự án (Go to project).</li>
            <li>Chép link Ứng dụng web có đuôi /exec và dán vào ô cuối trang này.</li>
          </ol>
          <button
            type="button"
            onClick={async () => {
              await navigator.clipboard.writeText(script);
              setCopied(true);
            }}
            className={`${button.primary} justify-self-start`}
          >
            {copied ? "Đã chép" : "Chép đoạn mã"}
          </button>
          <textarea readOnly aria-label="Đoạn mã Apps Script" value={script} rows={8} onFocus={(event) => event.target.select()} className="w-full rounded-md border border-line bg-mist p-3 font-mono text-base" />
        </div>
      )}
      {(script || drive.waiting) && (
        <div>
          <label htmlFor="drive-url" className="mb-1 block font-bold">
            Link Ứng dụng web
          </label>
          <div className="flex flex-col gap-3 sm:flex-row">
            <input id="drive-url" inputMode="url" value={url} placeholder="https://script.google.com/macros/s/.../exec" onChange={(event) => setUrl(event.target.value)} className={input} />
            <button type="button" disabled={!url.trim() || connect.isPending} onClick={() => connect.mutate()} className={`${button.primary} shrink-0`}>
              {connect.isPending ? "Đang thử" : "Kiểm tra và lưu"}
            </button>
          </div>
          {problem(connect.error)}
        </div>
      )}
    </div>
  );
}
