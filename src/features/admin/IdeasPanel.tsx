import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { ARTICLE_TOPICS } from "../../../shared/constants";
import type { ArticleIdea, ArticleIdeaInput, ArticleQueue, WritingSettings } from "../../../shared/contracts";
import { RequestError, type AdminApi } from "../../shared/api";
import { button } from "../../shared/ui/button";
import { Field } from "../../shared/ui/Field";
import { LoadError, Loading } from "../../shared/ui/Status";
import { TextArea } from "./TextArea";
import { TopicSelect } from "./TopicSelect";

export const ideasKey = ["admin", "ideas"];
const WRITING_REFRESH_MS = 15_000;

/** Hàng chờ của hệ thống tự viết bài. */
export function IdeasPanel({ api, onOpenArticle, onOpenAi }: { api: AdminApi; onOpenArticle(slug: string): void; onOpenAi(): void }) {
  const queryClient = useQueryClient();
  const [adding, setAdding] = useState(false);
  const query = useQuery({
    queryKey: ideasKey,
    queryFn: api.ideas,
    staleTime: 0,
    refetchInterval: ({ state }) => (state.data?.ideas.some((idea) => idea.status === "writing") ? WRITING_REFRESH_MS : false),
  });
  const keep = { onSuccess: (queue: ArticleQueue) => queryClient.setQueryData(ideasKey, queue) };
  const suggest = useMutation({ mutationFn: api.suggestIdeas, ...keep });
  const write = useMutation({
    mutationFn: (idea: ArticleIdea) => api.writeIdea(idea.id),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["admin"] }),
  });
  if (query.isPending) return <Loading />;
  if (query.isError && !query.data) return <LoadError error={query.error} onRetry={query.refetch} />;

  const { ideas, settings, available } = query.data;
  const error = suggest.error ?? write.error;
  return (
    <section className="mt-5 max-w-3xl">
      {!available && (
        <p className="mb-4 rounded-md bg-mist px-4 py-3">
          Chưa có AI để viết bài.{" "}
          <button type="button" onClick={onOpenAi} className="min-h-11 font-bold text-forest underline underline-offset-4">
            Chọn model AI
          </button>
        </p>
      )}
      <Settings api={api} settings={settings} />

      <h2 className="mt-8 text-2xl">Chủ đề đang chờ</h2>
      <div className="mt-3 flex flex-wrap gap-3">
        <button type="button" aria-expanded={adding} onClick={() => setAdding(!adding)} className={button.primary}>
          Thêm chủ đề
        </button>
        <button type="button" disabled={!available || suggest.isPending} onClick={() => suggest.mutate()} className={button.outline}>
          {suggest.isPending ? "AI đang nghĩ" : "Nhờ AI gợi ý"}
        </button>
      </div>
      {adding && <IdeaForm api={api} onClose={() => setAdding(false)} />}
      {write.isPending && (
        <p role="status" className="mt-4 rounded-md bg-mist px-4 py-3">
          Đang viết "{write.variables.title}". Việc này thường mất một đến năm phút, hãy giữ trang này mở.
        </p>
      )}
      {write.isSuccess && (
        <p role="status" className="mt-4 rounded-md bg-mist px-4 py-3">
          {write.data.status === "published" ? "Đã viết và đăng" : "Đã viết xong bản nháp"} "{write.data.title}".{" "}
          <button type="button" onClick={() => onOpenArticle(write.data.slug)} className="min-h-11 font-bold text-forest underline underline-offset-4">
            {write.data.status === "published" ? "Mở bài" : "Đọc và duyệt"}
          </button>
        </p>
      )}
      {error && (
        <p role="alert" className="mt-4 text-danger">
          {error.message}
        </p>
      )}
      <ol className="mt-5 divide-y divide-line border-y border-line">
        {ideas.map((idea) => (
          <IdeaRow key={idea.id} idea={idea} api={api} canWrite={available && !write.isPending} onWrite={() => write.mutate(idea)} />
        ))}
      </ol>
      {!ideas.length && <p className="py-10 text-center text-muted">Hết chủ đề. Tới lịch, AI sẽ tự gợi ý thêm.</p>}
    </section>
  );
}

const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, index) => from + index);
const LIMITS = [
  { name: "articlesPerRun", label: "Số bài mỗi lần chạy", values: range(1, 3), unit: "bài" },
  { name: "imagesPerArticle", label: "Ảnh tối đa mỗi bài", values: range(0, 5), unit: "ảnh", hint: "Tính cả ảnh đầu bài." },
  { name: "chartsPerArticle", label: "Biểu đồ tối đa mỗi bài", values: range(0, 3), unit: "biểu đồ", hint: "AI chỉ thêm khi nguồn có số liệu hoặc các bước rõ ràng." },
] as const;
const MODES: [WritingSettings["publishMode"], string, string][] = [
  ["manual", "Duyệt tay", "Bài được lưu nháp. Khách chỉ thấy sau khi bạn đọc và bấm Đăng bài."],
  ["auto", "Tự động đăng", "Bài đạt mọi kiểm tra thì lên trang ngay, chưa có ai đọc lại. Bài chưa đạt vẫn nằm ở bản nháp."],
];

/** Mỗi lựa chọn được lưu ngay khi đổi. */
function Settings({ api, settings }: { api: AdminApi; settings: WritingSettings }) {
  const queryClient = useQueryClient();
  const save = useMutation({ mutationFn: api.saveWritingSettings, onSuccess: (queue) => queryClient.setQueryData(ideasKey, queue) });
  const shown = save.isPending ? save.variables : settings;
  const change = (patch: Partial<WritingSettings>) => save.mutate({ ...settings, ...patch });
  return (
    <fieldset disabled={save.isPending} className="grid gap-6">
      <legend className="sr-only">Cài đặt tự viết bài</legend>
      <label className="flex min-h-11 items-start gap-3">
        <input type="checkbox" checked={shown.automatic} onChange={(event) => change({ automatic: event.target.checked })} className="mt-0.5 size-6 shrink-0 accent-forest" />
        <span>
          <strong className="block">Tự viết bài vào 6 giờ sáng thứ Hai và thứ Năm</strong>
          <span className="text-muted">Khi còn 6 bài AI chưa duyệt, hệ thống tạm nghỉ.</span>
        </span>
      </label>
      <div className="grid gap-4 sm:grid-cols-3">
        {LIMITS.map((limit) => (
          <div key={limit.name}>
            <label htmlFor={limit.name} className="mb-1 block font-bold">
              {limit.label}
            </label>
            <select id={limit.name} value={shown[limit.name]} onChange={(event) => change({ [limit.name]: Number(event.target.value) })} className="h-12 w-full rounded-md border border-line bg-white px-3">
              {limit.values.map((value) => (
                <option key={value} value={value}>
                  {value ? `${value} ${limit.unit}` : "Không"}
                </option>
              ))}
            </select>
            {"hint" in limit && <p className="mt-1 text-muted">{limit.hint}</p>}
          </div>
        ))}
      </div>
      <fieldset>
        <legend className="mb-1 font-bold">Chế độ kiểm duyệt</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          {MODES.map(([mode, label, about]) => (
            <label key={mode} className={`flex items-start gap-3 rounded-lg border p-4 ${shown.publishMode === mode ? "border-forest bg-mist" : "border-line"}`}>
              <input type="radio" name="publish-mode" checked={shown.publishMode === mode} onChange={() => change({ publishMode: mode })} className="mt-0.5 size-5 shrink-0 accent-forest" />
              <span>
                <strong className="block">{label}</strong>
                {about}
              </span>
            </label>
          ))}
        </div>
        {shown.publishMode === "auto" && <p className="mt-3 text-muted">Hệ thống kiểm tra: có nguồn, có câu nhắc hỏi bác sĩ, không có lời hứa chữa bệnh, không khuyên bỏ thuốc, không bán hàng, và mọi con số đều có trong nguồn. Máy không bắt được mọi lỗi về ý, nên hãy đọc lại các bài đã đăng.</p>}
      </fieldset>
      {save.isSuccess && <p role="status">Đã lưu cài đặt.</p>}
      {save.isError && (
        <p role="alert" className="text-danger">
          {save.error.message}
        </p>
      )}
    </fieldset>
  );
}

function IdeaRow({ idea, api, canWrite, onWrite }: { idea: ArticleIdea; api: AdminApi; canWrite: boolean; onWrite(): void }) {
  const queryClient = useQueryClient();
  const remove = useMutation({ mutationFn: () => api.removeIdea(idea.id), onSettled: () => queryClient.invalidateQueries({ queryKey: ideasKey }) });
  const writing = idea.status === "writing";
  return (
    <li className="flex flex-col gap-1 py-4 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
      <div className="min-w-0">
        <p className="font-bold leading-snug">{idea.title}</p>
        <p className="text-muted">
          {ARTICLE_TOPICS[idea.topic]}
          {idea.sourceUrls.length > 0 && ` · ${idea.sourceUrls.map((url) => new URL(url).hostname.replace(/^www\./, "")).join(", ")}`}
        </p>
        {idea.status === "failed" && <p className="text-danger">Lần viết trước chưa xong: {idea.error}</p>}
        {remove.isError && <p className="text-danger">{remove.error.message}</p>}
      </div>
      <div className="flex shrink-0 gap-2">
        {writing ? (
          <p className="flex min-h-11 items-center">Đang viết</p>
        ) : (
          <>
            <button type="button" disabled={!canWrite} onClick={onWrite} aria-label={`Viết ngay: ${idea.title}`} className="min-h-11 pr-2 font-bold text-forest underline underline-offset-4 disabled:opacity-50">
              Viết ngay
            </button>
            <button type="button" disabled={remove.isPending} onClick={() => remove.mutate()} aria-label={`Bỏ chủ đề: ${idea.title}`} className="min-h-11 px-2 text-danger underline underline-offset-4">
              Bỏ
            </button>
          </>
        )}
      </div>
    </li>
  );
}

function IdeaForm({ api, onClose }: { api: AdminApi; onClose(): void }) {
  const queryClient = useQueryClient();
  const add = useMutation({
    mutationFn: (idea: ArticleIdeaInput) => api.addIdea(idea),
    onSuccess: (queue) => {
      queryClient.setQueryData(ideasKey, queue);
      onClose();
    },
  });
  const fields = add.error instanceof RequestError ? add.error.fields : {};
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const text = (name: string) => String(form.get(name) ?? "").trim();
    add.mutate({ title: text("idea-title"), topic: text("idea-topic") as ArticleIdeaInput["topic"], searchTerm: "", sourceUrls: text("idea-sources").split(/\s+/).filter(Boolean) });
  };
  return (
    <form onSubmit={submit} noValidate className="mt-4 grid gap-4 rounded-md bg-mist p-4">
      <Field name="idea-title" label="Bài muốn viết" placeholder="Ví dụ: Cách ngâm và nấu hạt sen" maxLength={120} error={fields.title} />
      <TopicSelect id="idea-topic" />
      <TextArea
        name="idea-sources"
        label="Link nguồn (không bắt buộc)"
        hint="Mỗi dòng một link, tối đa 3, từ trang của WHO, Bộ Y tế, Viện Dinh dưỡng, NHS, CDC, NIH hoặc FDA. Để trống thì hệ thống tự tìm."
        rows={3}
        error={Object.entries(fields).find(([key]) => key.startsWith("sourceUrls"))?.[1]}
      />
      {add.isError && (
        <p role="alert" className="text-danger">
          {add.error.message}
        </p>
      )}
      <div className="flex flex-wrap gap-3">
        <button type="submit" disabled={add.isPending} className={button.primary}>
          Thêm vào hàng chờ
        </button>
        <button type="button" onClick={onClose} className={button.outline}>
          Bỏ qua
        </button>
      </div>
    </form>
  );
}
