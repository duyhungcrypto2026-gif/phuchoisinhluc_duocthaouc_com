import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import type { ArticleInput, ArticleStatus, ManagedArticle } from "../../../shared/contracts";
import { RequestError, type AdminApi } from "../../shared/api";
import { button } from "../../shared/ui/button";
import { Field } from "../../shared/ui/Field";
import { RichText } from "../../shared/ui/RichText";
import { ArticleCover } from "../articles/ArticleCover";
import { ideasKey } from "./IdeasPanel";
import { prepareImage } from "./resize-image";
import { TextArea } from "./TextArea";
import { TopicSelect } from "./TopicSelect";

type Draft = Omit<ArticleInput, "status">;
const EMPTY: Draft = { topic: "an-uong", title: "", summary: "", body: "", sources: [{ name: "", url: "" }] };
const DISCARD = "Bỏ những thay đổi chưa lưu?";

/** onClose nhận câu báo kết quả khi đã lưu hoặc xoá. */
export function ArticleForm({ api, article, onClose }: { api: AdminApi; article?: ManagedArticle; onClose(result?: string): void }) {
  const queryClient = useQueryClient();
  const [draft, setDraft] = useState<Draft>(() => (article ? { topic: article.topic, title: article.title, summary: article.summary, body: article.body, image: article.image, sources: article.sources } : EMPTY));
  const [changed, setChanged] = useState(false);
  const [preview, setPreview] = useState(false);
  const change = (patch: Partial<Draft>) => {
    setDraft((current) => ({ ...current, ...patch }));
    setChanged(true);
  };

  useEffect(() => {
    if (!changed) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [changed]);

  const save = useMutation({
    mutationFn: (status: ArticleStatus) => {
      const input = { ...draft, status, sources: draft.sources.filter((source) => source.name.trim() || source.url.trim()) };
      return article ? api.updateArticle(article.slug, input) : api.addArticle(input);
    },
    onSuccess: async (saved) => {
      await queryClient.invalidateQueries();
      onClose(saved.status === "published" ? `Bài "${saved.title}" đang hiện trên trang.` : `Đã lưu bản nháp "${saved.title}". Khách chưa thấy bài này.`);
    },
  });
  const remove = useMutation({
    mutationFn: () => api.removeArticle(article!.slug),
    onSuccess: async () => {
      await queryClient.invalidateQueries();
      onClose(article!.builtIn ? `Đã trở về bản gốc của "${article!.title}".` : `Đã xoá "${article!.title}".`);
    },
  });
  const busy = save.isPending || remove.isPending;
  const error = save.error ?? remove.error;
  const fields = error instanceof RequestError ? error.fields : {};
  const published = article?.status === "published";

  const submit = (event: FormEvent) => {
    event.preventDefault();
    save.mutate(published ? "published" : "draft");
  };
  const removeQuestion = article?.builtIn ? "Bỏ bản đã sửa và trở về bài gốc?" : `Xoá bài "${article?.title}"? Không thể khôi phục.`;
  return (
    <form onSubmit={submit} noValidate className="mx-auto mt-3 grid max-w-3xl gap-5">
      <div className="flex flex-wrap items-center justify-between gap-x-4">
        <button type="button" onClick={() => (!changed || window.confirm(DISCARD)) && onClose()} className="min-h-11 text-forest underline underline-offset-4">
          Quay lại danh sách
        </button>
        <button type="button" aria-pressed={preview} onClick={() => setPreview(!preview)} className="min-h-11 font-bold text-forest underline underline-offset-4">
          {preview ? "Sửa tiếp" : "Xem trước"}
        </button>
      </div>
      <h2 className="text-2xl">{article ? "Sửa bài viết" : "Viết bài mới"}</h2>
      {article && <Checks article={article} />}

      {preview ? (
        <div className="rounded-lg border border-line p-4 sm:p-6">
          <h3 className="text-3xl leading-tight">{draft.title}</h3>
          <ArticleCover article={draft} eager className="mt-4 rounded-lg" />
          <p className="mt-4 text-xl leading-relaxed">{draft.summary}</p>
          <RichText text={draft.body} />
        </div>
      ) : (
        <>
          <Field name="title" label="Tiêu đề" maxLength={120} value={draft.title} onChange={(event) => change({ title: event.target.value })} error={fields.title} />
          <TopicSelect id="topic" value={draft.topic} onChange={(event) => change({ topic: event.target.value as Draft["topic"] })} />
          <TextArea name="summary" label="Tóm tắt" rows={3} maxLength={300} value={draft.summary} onChange={(event) => change({ summary: event.target.value })} error={fields.summary} />
          <ImagePicker api={api} draft={draft} onChange={(image) => change({ image })} />
          <TextArea
            name="body"
            label="Nội dung"
            hint="Cách nhau một dòng trống là một đoạn. Dòng bắt đầu bằng ## là tiêu đề mục, bằng dấu - là danh sách. **Chữ** là in đậm."
            rows={20}
            value={draft.body}
            onChange={(event) => change({ body: event.target.value })}
            error={fields.body}
          />
          <Sources sources={draft.sources} fields={fields} onChange={(sources) => change({ sources })} />
        </>
      )}

      {error && (
        <p role="alert" className="text-danger">
          {error.message}
        </p>
      )}
      <div className="flex flex-wrap gap-3 border-t border-line pt-5">
        {published ? (
          <>
            <button type="submit" disabled={busy} className={button.primary}>
              Lưu thay đổi
            </button>
            <button type="button" disabled={busy} onClick={() => save.mutate("draft")} className={button.outline}>
              Ẩn bài
            </button>
          </>
        ) : (
          <>
            <button type="button" disabled={busy} onClick={() => save.mutate("published")} className={button.primary}>
              Đăng bài
            </button>
            <button type="submit" disabled={busy} className={button.outline}>
              Lưu nháp
            </button>
          </>
        )}
        {article?.edited && (
          <button type="button" disabled={busy} onClick={() => window.confirm(removeQuestion) && remove.mutate()} className="min-h-12 px-3 text-danger underline underline-offset-4">
            {article.builtIn ? "Trở về bài gốc" : "Xoá bài"}
          </button>
        )}
      </div>
    </form>
  );
}

/** Kết quả kiểm tra tự động của bản đã lưu, và lời nhắc cho người duyệt. */
function Checks({ article }: { article: ManagedArticle }) {
  if (!article.issues.length && !article.notes.length) return null;
  return (
    <div className="rounded-lg bg-mist px-5 py-4">
      {article.issues.length > 0 && (
        <>
          <p className="font-bold text-danger">Cần sửa trước khi đăng</p>
          <ul className="mb-3 list-disc pl-5">
            {article.issues.map((issue) => (
              <li key={issue}>{issue}</li>
            ))}
          </ul>
        </>
      )}
      {article.notes.length > 0 && (
        <>
          <p className="font-bold">{article.aiWritten ? "Bài do AI viết" : "Ghi chú"}</p>
          <ul className="list-disc pl-5">
            {article.notes.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

function ImagePicker({ api, draft, onChange }: { api: AdminApi; draft: Draft; onChange(image: string | undefined): void }) {
  const [description, setDescription] = useState("");
  const available = useQuery({ queryKey: ideasKey, queryFn: api.ideas }).data?.available ?? false;
  const options = { onSuccess: ({ image }: { image: string }) => onChange(image) };
  const upload = useMutation({ mutationFn: async (file: File) => api.uploadImage(await prepareImage(file)), ...options });
  const draw = useMutation({ mutationFn: () => api.drawImage(description), ...options });
  const busy = upload.isPending || draw.isPending;
  const error = upload.error ?? draw.error;
  const choose = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    draw.reset();
    upload.mutate(file);
  };
  return (
    <fieldset className="grid gap-3">
      <legend className="mb-1 font-bold">Ảnh minh hoạ</legend>
      <ArticleCover article={draft} sizes="(min-width: 640px) 24rem, 100vw" className="rounded-lg sm:max-w-sm" />
      <div className="flex flex-wrap items-center gap-3">
        <label className={`${button.outline} cursor-pointer focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-forest`}>
          Chọn ảnh từ máy
          <input type="file" accept="image/*" disabled={busy} onChange={choose} className="sr-only" />
        </label>
        {draft.image && (
          <button type="button" disabled={busy} onClick={() => onChange(undefined)} className="min-h-12 px-3 text-danger underline underline-offset-4">
            Bỏ ảnh
          </button>
        )}
      </div>
      {available && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="flex-1">
            <label htmlFor="picture" className="mb-1 block">
              Hoặc mô tả hình để AI vẽ (tiếng Anh cho kết quả sát hơn)
            </label>
            <input id="picture" value={description} maxLength={600} onChange={(event) => setDescription(event.target.value)} placeholder="a bowl of lotus seed soup" className="h-12 w-full rounded-md border border-line bg-white px-4" />
          </div>
          <button
            type="button"
            disabled={busy || description.trim().length < 3}
            onClick={() => {
              upload.reset();
              draw.mutate();
            }}
            className={button.outline}
          >
            Vẽ ảnh
          </button>
        </div>
      )}
      {busy && <p role="status">{draw.isPending ? "AI đang vẽ, thường mất vài giây." : "Đang tải ảnh lên."}</p>}
      {error && (
        <p role="alert" className="text-danger">
          {error.message}
        </p>
      )}
    </fieldset>
  );
}

function Sources({ sources, fields, onChange }: { sources: Draft["sources"]; fields: Record<string, string>; onChange(sources: Draft["sources"]): void }) {
  const error = Object.entries(fields).find(([key]) => key.startsWith("sources"))?.[1];
  const edit = (position: number, patch: Partial<Draft["sources"][number]>) => onChange(sources.map((source, index) => (index === position ? { ...source, ...patch } : source)));
  const input = "h-12 w-full rounded-md border border-line bg-white px-4";
  return (
    <fieldset>
      <legend className="mb-1 font-bold">Nguồn tham khảo</legend>
      <ul className="grid gap-4">
        {sources.map((source, index) => (
          <li key={index} className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
            <input aria-label={`Tên nguồn ${index + 1}`} placeholder="Tên nguồn" value={source.name} onChange={(event) => edit(index, { name: event.target.value })} className={input} />
            <input aria-label={`Link nguồn ${index + 1}`} placeholder="https://" inputMode="url" value={source.url} onChange={(event) => edit(index, { url: event.target.value })} className={input} />
            <button type="button" aria-label={`Bỏ nguồn ${index + 1}`} onClick={() => onChange(sources.filter((_, position) => position !== index))} className="min-h-11 justify-self-start px-2 text-danger underline underline-offset-4">
              Bỏ
            </button>
          </li>
        ))}
      </ul>
      {error && (
        <p role="alert" className="mt-1 text-danger">
          {error}
        </p>
      )}
      <button type="button" onClick={() => onChange([...sources, { name: "", url: "" }])} className="mt-1 min-h-11 font-bold text-forest underline underline-offset-4">
        Thêm nguồn
      </button>
    </fieldset>
  );
}
