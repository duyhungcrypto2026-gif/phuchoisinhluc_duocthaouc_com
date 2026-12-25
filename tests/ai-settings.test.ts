import path from "node:path";
import { afterEach, expect, test, vi } from "vitest";
import type { AiChoices, AiModel, AiSettings, ArticleQueue } from "../shared/contracts";
import { workersAi } from "../server/platform/cloudflare/workers-ai";
import { openSqlite } from "../server/platform/node/sqlite-database";
import { ADMIN_TOKEN, adminHeaders, createTestApp, json } from "./helpers";

const KEY = "khoa-bi-mat-0123456789-abcd";
const PNG = `iVBOR${"A".repeat(20)}`;
type App = ReturnType<typeof createTestApp>;
const send = (app: App, route: string, method = "GET", data?: unknown) => app.request(`/api/admin${route}`, data === undefined ? { method, headers: adminHeaders } : json(data, adminHeaders, method));
const read = async <Result>(response: Response | Promise<Response>) => (await (await response).json()) as Result;
const google: AiChoices = { write: { provider: "google", model: "gemini-3.8-flash" }, draw: { provider: "google", model: "gemini-3.1-flash-image" }, redraw: { provider: "google", model: "gemini-3.1-flash-image" } };
const mockFetch = (answer: (url: string, init: RequestInit) => unknown, status = 200) => {
  const mock = vi.fn(async (input: string | URL | Request, init: RequestInit = {}) => Response.json(answer(String(input instanceof Request ? input.url : input), init), { status }));
  vi.stubGlobal("fetch", mock);
  return mock;
};
afterEach(() => void vi.unstubAllGlobals());

test("khoá API được mã hoá khi lưu và không bao giờ gửi lại", async () => {
  const db = openSqlite(":memory:", path.resolve("migrations"));
  const app = createTestApp({ db });
  const saved = await send(app, "/ai/keys/google", "PUT", { key: KEY });
  const text = await saved.text();
  expect(text).not.toContain(KEY);
  expect((JSON.parse(text) as AiSettings).providers).toContainEqual({ id: "google", ready: true, keyEnding: "abcd" });
  expect(await (await send(app, "/ai")).text()).not.toContain(KEY);
  expect(JSON.stringify(await db.all("SELECT * FROM ai_settings"))).not.toContain(KEY);
  expect((await app.request("/api/admin/ai")).status).toBe(401);

  const other = createTestApp({ db, adminToken: `${ADMIN_TOKEN}-moi` });
  expect((await other.request("/api/admin/ai", { headers: adminHeaders })).status).toBe(401);
  expect((await read<AiSettings>(send(app, "/ai/keys/google", "DELETE"))).providers).toContainEqual({ id: "google", ready: false, keyEnding: null });
});

test("không có ADMIN_TOKEN hoặc là Cloudflare thì không nhận khoá", async () => {
  expect((await send(createTestApp(), "/ai/keys/cloudflare", "PUT", { key: KEY })).status).toBe(400);
  expect((await send(createTestApp(), "/ai/keys/khac", "PUT", { key: KEY })).status).toBe(400);
});

test("đổi model rồi hệ thống tự viết bài dùng model đó", async () => {
  const app = createTestApp();
  expect((await read<ArticleQueue>(send(app, "/article-ideas"))).available).toBe(false);
  await send(app, "/ai/keys/google", "PUT", { key: KEY });
  expect((await read<AiSettings>(send(app, "/ai/choices", "PUT", google))).choices).toEqual(google);
  expect((await read<ArticleQueue>(send(app, "/article-ideas"))).available).toBe(true);
  const mock = mockFetch(() => ({ candidates: [{ content: { parts: [{ inlineData: { mimeType: "image/png", data: PNG } }] } }] }));
  const { image } = await read<{ image: string }>(send(app, "/article-images/draw", "POST", { description: "a bowl of rice" }));
  expect(image).toMatch(/^\/api\/media\/ai-/);
  const [url, init] = mock.mock.calls[0]!;
  expect(String(url)).toContain("/models/gemini-3.1-flash-image:generateContent");
  expect(String(url)).not.toContain(KEY);
  expect(new Headers(init!.headers).get("x-goog-api-key")).toBe(KEY);
});

test("chạy thử từng nhà cung cấp", async () => {
  const app = createTestApp();
  for (const provider of ["google", "openai", "anthropic"]) await send(app, `/ai/keys/${provider}`, "PUT", { key: KEY });
  const run = (task: string, provider: string, model: string) => read<{ text?: string; image?: string }>(send(app, `/ai/test/${task}`, "POST", { provider, model }));
  mockFetch(() => ({ candidates: [{ content: { parts: [{ text: "nghĩ", thought: true }, { text: "Gạo lứt." }] } }] }));
  expect((await run("write", "google", "gemini-3.8-flash")).text).toBe("Gạo lứt.");
  mockFetch(() => ({ status: "completed", output: [{ type: "reasoning" }, { type: "message", content: [{ type: "output_text", text: "Gạo lứt." }] }] }));
  expect((await run("write", "openai", "gpt-6.3-astra")).text).toBe("Gạo lứt.");
  mockFetch(() => ({ data: [{ b64_json: PNG }] }));
  expect((await run("draw", "openai", "gpt-image-2.6-flare")).image).toBe(`data:image/png;base64,${PNG}`);

  const events = [
    { type: "message_start", message: { id: "msg_1", type: "message", role: "assistant", model: "claude-opus-5-6", content: [], stop_reason: null, stop_sequence: null, usage: { input_tokens: 1, output_tokens: 1 } } },
    { type: "content_block_start", index: 0, content_block: { type: "text", text: "" } },
    { type: "content_block_delta", index: 0, delta: { type: "text_delta", text: "Gạo lứt." } },
    { type: "content_block_stop", index: 0 },
    { type: "message_delta", delta: { stop_reason: "end_turn", stop_sequence: null }, usage: { output_tokens: 3 } },
    { type: "message_stop" },
  ];
  vi.stubGlobal("fetch", async () => new Response(events.map((event) => `event: ${event.type}\ndata: ${JSON.stringify(event)}\n\n`).join(""), { headers: { "content-type": "text/event-stream" } }));
  expect((await run("write", "anthropic", "claude-opus-5-6")).text).toBe("Gạo lứt.");
});

test("danh sách model chỉ gồm model hợp với việc cần làm", async () => {
  const app = createTestApp();
  await send(app, "/ai/keys/openai", "PUT", { key: KEY });
  mockFetch(() => ({ data: ["gpt-6.3-astra", "gpt-image-2.6-flare", "whisper-1", "gpt-realtime"].map((id, created) => ({ id, created })) }));
  const names = async (task: string) => (await read<AiModel[]>(send(app, `/ai/models/openai/${task}`))).map(({ id }) => id);
  expect(await names("write")).toEqual(["gpt-6.3-astra"]);
  expect(await names("draw")).toEqual(["gpt-image-2.6-flare"]);
});

test("báo lỗi dễ hiểu và không làm lộ khoá khi nhà cung cấp từ chối", async () => {
  const app = createTestApp();
  await send(app, "/ai/keys/openai", "PUT", { key: KEY });
  mockFetch(() => ({ error: { message: `Incorrect API key provided: ${KEY}` } }), 401);
  const response = await send(app, "/ai/test/write", "POST", { provider: "openai", model: "gpt-6.3-astra" });
  expect(response.status).toBe(503);
  const text = await response.text();
  expect(text).toContain("không nhận khoá API");
  expect(text).not.toContain(KEY);
  expect((await send(app, "/ai/test/write", "POST", { provider: "google", model: "gemini-3.8-flash" })).status).toBe(503);
});

test("lựa chọn model lưu từ bản cũ vẫn giữ nguyên, phần thiết kế lại ảnh dùng mặc định", async () => {
  const db = openSqlite(":memory:", path.resolve("migrations"));
  const { redraw: _, ...old } = google;
  await db.batch([{ sql: "INSERT INTO ai_settings (key, value) VALUES ('choices', ?)", params: [JSON.stringify(old)] }]);
  const { choices } = await read<AiSettings>(send(createTestApp({ db }), "/ai"));
  expect(choices).toEqual({ ...old, redraw: { provider: "cloudflare", model: "@cf/black-forest-labs/flux-2-klein-4b" } });
});

test("Cloudflare nhận ảnh gốc khi thiết kế lại, và chỉ với model sửa được ảnh", async () => {
  const run = vi.fn(async (_model: string, _input: Record<string, unknown>) => ({ image: PNG }));
  const ai = workersAi({ run, models: async () => [{ name: "@cf/black-forest-labs/flux-1-schnell" }, { name: "@cf/black-forest-labs/flux-2-klein-4b" }] });
  expect((await ai.listModels("redraw")).map(({ id }) => id)).toEqual(["@cf/black-forest-labs/flux-2-klein-4b"]);
  await ai.redraw("@cf/black-forest-labs/flux-2-klein-4b", "a bowl", { type: "image/png", data: "iVBORw0K" });
  const { multipart } = run.mock.calls[0]![1] as { multipart: { body: ReadableStream; contentType: string } };
  const form = await new Response(multipart.body, { headers: { "Content-Type": multipart.contentType } }).formData();
  expect(form.get("prompt")).toBe("a bowl");
  expect((form.get("input_image_0") as File).type).toBe("image/png");
  await expect(ai.redraw("@cf/black-forest-labs/flux-1-schnell", "a bowl", { type: "image/png", data: "iVBORw0K" })).rejects.toThrow("FLUX.2");
});
