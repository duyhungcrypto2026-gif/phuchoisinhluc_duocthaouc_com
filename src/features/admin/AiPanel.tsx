import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { DEFAULT_REDRAW } from "../../../shared/constants";
import type { AiChoice, AiProviderId, AiProviderStatus, AiSettings, AiTask } from "../../../shared/contracts";
import type { AdminApi } from "../../shared/api";
import { button } from "../../shared/ui/button";
import { LoadError, Loading } from "../../shared/ui/Status";
import { ideasKey } from "./IdeasPanel";

const aiKey = ["admin", "ai"];
const MODELS_STALE_MS = 10 * 60_000;

type Provider = { name: string; about: string; keyUrl?: string; keySteps?: string; models: Partial<Record<AiTask, string>> };
/** models: gợi ý ban đầu khi chuyển sang nhà cung cấp này. Danh sách thật được tải từ chính nhà cung cấp. */
const PROVIDERS: Record<AiProviderId, Provider> = {
  cloudflare: {
    name: "Cloudflare Workers AI",
    about: "Có sẵn, không cần khoá. Có lượt miễn phí mỗi ngày.",
    models: { write: "@cf/aisingapore/gemma-sea-lion-v4-27b-it", draw: "@cf/black-forest-labs/flux-1-schnell", redraw: DEFAULT_REDRAW.model },
  },
  google: {
    name: "Google Gemini",
    about: "Viết và vẽ được.",
    keyUrl: "https://aistudio.google.com/apikey",
    keySteps: "Đăng nhập Google, bấm Create API key rồi chép khoá.",
    models: { write: "gemini-3.8-flash", draw: "gemini-3.1-flash-image", redraw: "gemini-3.1-flash-image" },
  },
  openai: {
    name: "OpenAI",
    about: "Viết và vẽ được. Cần nạp tiền trước.",
    keyUrl: "https://platform.openai.com/api-keys",
    keySteps: "Nạp tiền ở mục Billing, bấm Create new secret key rồi chép khoá.",
    models: { write: "gpt-6.3-astra", draw: "gpt-image-2.6-flare", redraw: "gpt-image-2.6-flare" },
  },
  anthropic: {
    name: "Anthropic Claude",
    about: "Chỉ viết, không vẽ ảnh. Cần nạp tiền trước.",
    keyUrl: "https://platform.claude.com/settings/keys",
    keySteps: "Nạp tiền ở mục Billing, bấm Create Key rồi chép khoá.",
    models: { write: "claude-opus-5-6" },
  },
};
const TASKS: Record<AiTask, string> = { write: "Model viết bài", draw: "Model vẽ ảnh", redraw: "Model thiết kế lại ảnh" };
const IDS = Object.keys(PROVIDERS) as AiProviderId[];

/** Chọn model AI cho hệ thống tự viết bài và nút vẽ ảnh. */
export function AiPanel({ api }: { api: AdminApi }) {
  const query = useQuery({ queryKey: aiKey, queryFn: api.ai });
  if (query.isPending) return <Loading />;
  if (query.isError && !query.data) return <LoadError error={query.error} onRetry={query.refetch} />;
  const settings = query.data;
  return (
    <section className="mt-5 grid max-w-3xl gap-10">
      <Guide />
      {(["write", "draw", "redraw"] as const).map((task) => (
        <Choice key={task} api={api} task={task} settings={settings} />
      ))}
      <div>
        <h2 className="text-2xl">Khoá API</h2>
        <p className="mt-1 text-muted">Khoá được mã hoá trước khi lưu và không hiện lại. Khi đổi ADMIN_TOKEN trên Cloudflare, bạn cần nhập lại các khoá.</p>
        <ul className="mt-3 divide-y divide-line border-y border-line">
          {IDS.filter((id) => PROVIDERS[id].keyUrl).map((id) => (
            <ProviderKey key={id} api={api} status={settings.providers.find((status) => status.id === id)!} />
          ))}
        </ul>
      </div>
    </section>
  );
}

function Guide() {
  return (
    <details className="rounded-lg bg-mist px-5 py-2">
      <summary className="min-h-11 cursor-pointer content-center font-bold">Cách cấu hình</summary>
      <ol className="mb-3 list-decimal space-y-2 pl-5">
        <li>Muốn dùng ngay thì để Cloudflare, không cần làm gì thêm.</li>
        <li>Muốn dùng Google, OpenAI hoặc Claude thì tạo khoá API ở trang của họ, dán vào phần Khoá API bên dưới và bấm Lưu khoá. Phí sử dụng do nhà cung cấp đó tính.</li>
        <li>Ở từng phần Model, chọn nhà cung cấp rồi chọn model.</li>
        <li>Bấm Chạy thử. Khi thấy kết quả đúng ý thì bấm Lưu lựa chọn.</li>
        <li>Mở tab Tự viết bài để chọn số bài, số ảnh, số biểu đồ và cách duyệt.</li>
      </ol>
      <p className="mb-3">Không gửi khoá API qua tin nhắn. Nếu nghi khoá bị lộ, hãy xoá khoá đó ở trang của nhà cung cấp rồi tạo khoá mới.</p>
    </details>
  );
}

/** Lưu cài đặt mới, và báo tab Tự viết bài đọc lại xem AI đã sẵn sàng chưa. */
function useKeepSettings() {
  const queryClient = useQueryClient();
  return async (settings: AiSettings) => {
    queryClient.setQueryData(aiKey, settings);
    await queryClient.invalidateQueries({ queryKey: ideasKey });
  };
}

function Choice({ api, task, settings }: { api: AdminApi; task: AiTask; settings: AiSettings }) {
  const saved = settings.choices[task];
  const [choice, setChoice] = useState<AiChoice>(saved);
  const ready = settings.providers.find(({ id }) => id === choice.provider)?.ready ?? false;
  const keep = useKeepSettings();
  const save = useMutation({ mutationFn: () => api.setAiChoices({ ...settings.choices, [task]: choice }), onSuccess: keep });
  const test = useMutation({ mutationFn: () => api.testAi(task, choice) });
  const models = useQuery({ queryKey: [...aiKey, "models", choice.provider, task], queryFn: () => api.aiModels(choice.provider, task), enabled: ready, staleTime: MODELS_STALE_MS, retry: false });
  const change = (next: AiChoice) => {
    setChoice(next);
    save.reset();
    test.reset();
  };
  const changed = choice.provider !== saved.provider || choice.model !== saved.model;
  const error = save.error ?? test.error;
  const listed = models.data ?? [];
  const input = "h-12 w-full rounded-md border border-line bg-white px-3";
  return (
    <div className="grid gap-4">
      <h2 className="text-2xl">{TASKS[task]}</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor={`${task}-provider`} className="mb-1 block font-bold">
            Nhà cung cấp
          </label>
          <select
            id={`${task}-provider`}
            value={choice.provider}
            onChange={(event) => {
              const provider = event.target.value as AiProviderId;
              change(provider === saved.provider ? saved : { provider, model: PROVIDERS[provider].models[task] ?? "" });
            }}
            className={input}
          >
            {IDS.filter((id) => PROVIDERS[id].models[task]).map((id) => (
              <option key={id} value={id}>
                {PROVIDERS[id].name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor={`${task}-model`} className="mb-1 block font-bold">
            Model
          </label>
          {listed.length ? (
            <select id={`${task}-model`} value={choice.model} onChange={(event) => change({ ...choice, model: event.target.value })} className={input}>
              {!listed.some(({ id }) => id === choice.model) && <option value={choice.model}>{choice.model}</option>}
              {listed.map(({ id, name }) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </select>
          ) : (
            <input id={`${task}-model`} value={choice.model} maxLength={150} autoCapitalize="none" spellCheck={false} onChange={(event) => change({ ...choice, model: event.target.value })} className={input} />
          )}
          {models.isFetching && <p className="mt-1 text-muted">Đang tải danh sách model</p>}
          {models.isError && <p className="mt-1 text-muted">Chưa tải được danh sách. {models.error.message}</p>}
        </div>
      </div>
      <p className="text-muted">{PROVIDERS[choice.provider].about}</p>
      {!ready && <p className="rounded-md bg-mist px-4 py-3">{choice.provider === "cloudflare" ? "Bản đang chạy chưa nối với AI của Cloudflare. Phần này chỉ có trên trang đã đưa lên Cloudflare." : "Nhà cung cấp này chưa có khoá dùng được. Hãy nhập ở phần Khoá API bên dưới."}</p>}
      <div className="flex flex-wrap gap-3">
        <button type="button" disabled={!changed || !choice.model.trim() || save.isPending} onClick={() => save.mutate()} className={button.primary}>
          Lưu lựa chọn
        </button>
        <button type="button" disabled={!ready || !choice.model.trim() || test.isPending} onClick={() => test.mutate()} className={button.outline}>
          {test.isPending ? "Đang chạy thử" : "Chạy thử"}
        </button>
      </div>
      {save.isSuccess && !changed && <p role="status">Đã lưu.</p>}
      {error && (
        <p role="alert" className="text-danger">
          {error.message}
        </p>
      )}
      {test.data && (
        <div role="status" className="rounded-lg border border-line p-4">
          <p className="font-bold">Model chạy được</p>
          {test.data.text && <p className="mt-1">{test.data.text}</p>}
          {test.data.image && <img src={test.data.image} alt="Ảnh vẽ thử" className="mt-2 w-full max-w-md rounded-md" />}
        </div>
      )}
    </div>
  );
}

function ProviderKey({ api, status }: { api: AdminApi; status: AiProviderStatus }) {
  const { name, keyUrl, keySteps } = PROVIDERS[status.id];
  const keep = useKeepSettings();
  const save = useMutation({ mutationFn: (key: string) => api.setAiKey(status.id, key), onSuccess: keep });
  const remove = useMutation({ mutationFn: () => api.removeAiKey(status.id), onSuccess: keep });
  const error = save.error ?? remove.error;
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    save.mutate(String(new FormData(form).get("key")).trim(), { onSuccess: () => form.reset() });
  };
  const state = !status.keyEnding ? "Chưa có khoá" : status.ready ? `Đang dùng khoá có đuôi ${status.keyEnding}` : "Khoá cũ không đọc được nữa, hãy nhập lại";
  return (
    <li className="py-5">
      <form onSubmit={submit} className="grid gap-3">
        <div>
          <h3 className="font-bold">{name}</h3>
          <p>{state}</p>
          <p className="text-muted">
            {keySteps}{" "}
            <a href={keyUrl} target="_blank" rel="noopener noreferrer" className="text-forest underline underline-offset-4">
              Mở trang tạo khoá
            </a>
          </p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <input name="key" type="password" autoComplete="new-password" required minLength={10} maxLength={500} aria-label={`Khoá API ${name}`} placeholder={status.keyEnding ? "Dán khoá mới để thay" : "Dán khoá API"} className="h-12 w-full rounded-md border border-line bg-white px-4" />
          <button type="submit" disabled={save.isPending} className={`${button.outline} shrink-0`}>
            Lưu khoá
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
