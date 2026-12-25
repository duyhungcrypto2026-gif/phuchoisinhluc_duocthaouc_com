import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { ARTICLE_TOPICS } from "../../../shared/constants";
import type { ArticleIdea, ArticleIdeaInput, ArticleQueue } from "../../../shared/contracts";
import { RequestError, type AdminApi } from "../../shared/api";
import { button } from "../../shared/ui/button";
import { Field } from "../../shared/ui/Field";
import { LoadError, Loading } from "../../shared/ui/Status";
import { TextArea } from "./TextArea";
import { TopicSelect } from "./TopicSelect";

export const ideasKey = ["admin", "ideas"];
const WRITING_REFRESH_MS = 15_000;

/** Hàng chờ của hệ thống tự viết bài. */
export function IdeasPanel({ api, onOpenArticle }: { api: AdminApi; onOpenArticle(slug: string): void }) {
  const queryClient = useQueryClient();
  const [adding, setAdding] = useState(false);
  const query = useQuery({
    queryKey: ideasKey,
    queryFn: api.ideas,
    staleTime: 0,
    refetchInterval: ({ state }) => (state.data?.ideas.some((idea) => idea.status === "writing") ? WRITING_REFRESH_MS : false),
  });
  const keep = { onSuccess: (queue: ArticleQueue) => queryClient.setQueryData(ideasKey, queue) };
  const setAutomatic = useMutation({ mutationFn: api.setAutomatic, ...keep });
  const suggest = useMutation({ mutationFn: api.suggestIdeas, ...keep });
  const write = useMutation({
    mutationFn: (idea: ArticleIdea) => api.writeIdea(idea.id),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["admin"] }),
  });
  if (query.isPending) return <Loading />;
  if (query.isError && !query.data) return <LoadError error={query.error} onRetry={query.refetch} />;

  const { ideas, automatic, available } = query.data;
  const error = setAutomatic.error ?? suggest.error ?? write.error;
  return (
    <section className="mt-5 max-w-3xl">
      {!available && <p className="mb-4 rounded-md bg-mist px-4 py-3">Bản đang chạy chưa nối với AI. Hệ thống tự viết bài chỉ hoạt động trên Cloudflare.</p>}
      <label className="flex min-h-11 items-start gap-3">
        <input type="checkbox" checked={automatic} disabled={setAutomatic.isPending} onChange={(event) => setAutomatic.mutate(event.target.checked)} className="mt-0.5 size-6 shrink-0 accent-forest" />
        <span>
          <strong className="block">Tự viết một bài vào 6 giờ sáng thứ Hai và thứ Năm</strong>
          <span className="text-muted">Bài được lưu nháp. Khách chỉ thấy sau khi bạn đọc và bấm Đăng bài. Khi còn 6 bài AI chưa duyệt, hệ thống tạm nghỉ.</span>
        </span>
      </label>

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
          Đang viết "{write.variables.title}". Việc này thường mất một đến hai phút, hãy giữ trang này mở.
        </p>
      )}
      {write.isSuccess && (
        <p role="status" className="mt-4 rounded-md bg-mist px-4 py-3">
          Đã viết xong bản nháp "{write.data.title}".{" "}
          <button type="button" onClick={() => onOpenArticle(write.data.slug)} className="min-h-11 font-bold text-forest underline underline-offset-4">
            Đọc và duyệt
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
