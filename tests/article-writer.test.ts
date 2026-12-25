import path from "node:path";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { runSchedule } from "../server/app";
import type { Ai, AiMessage } from "../server/kernel/ai";
import { openSqlite } from "../server/platform/node/sqlite-database";
import type { ArticleQueue, ManagedArticle } from "../shared/contracts";
import { adminHeaders, createTestApp, json } from "./helpers";

const paragraph = "Gừng tươi hợp với nhiều món canh và trà trong bữa cơm gia đình. ".repeat(14);
const answer = (extra = "") => `**TIÊU ĐỀ:** Gừng trong bếp nhà bạn
TÓM TẮT: Cách dùng gừng hằng ngày và những ai nên thận trọng.
ẢNH: fresh ginger root beside a teapot
NỘI DUNG:
${paragraph}

### Lưu ý
* Hỏi bác sĩ khi đang uống thuốc.
* Dùng không quá 4 gam mỗi ngày. ${extra}`;
const IDEAS = "an-toan | Rửa rau quả đúng cách tại nhà | food safety\nkhong-co | Chủ đề lạ không dùng được | x\nan-uong | Bữa ăn cân bằng gồm những gì? | nutrition";

const sourcePage = `<html><head><title>Ginger | NCCIH</title></head><body><main><script>bad()</script><p>${"Ginger is a plant used in cooking. ".repeat(30)}</p></main></body></html>`;
const searchPage = `<nlmSearchResult><list><document rank="0" url="https://medlineplus.gov/test.html"><content name="title">Test topic</content><content name="FullSummary">&lt;p&gt;${"Useful health text. ".repeat(40)}&lt;/p&gt;</content></document></list></nlmSearchResult>`;
const respond = async (url: string) => (url.includes("wsearch") ? new Response(searchPage, { headers: { "content-type": "text/xml" } }) : new Response(sourcePage, { headers: { "content-type": "text/html" } }));

/** Trả lần lượt từng câu; câu cuối được dùng lại. */
function fakeAi(...answers: string[]) {
  const calls: AiMessage[][] = [];
  const ai: Ai = {
    write: async (messages) => {
      calls.push(messages);
      return answers.length > 1 ? answers.shift()! : answers[0]!;
    },
    draw: async () => Buffer.from("tranh").toString("base64"),
  };
  return { ai, calls };
}
const newDb = () => openSqlite(":memory:", path.resolve("migrations"));
type App = ReturnType<typeof createTestApp>;
const get = async <Result>(app: App, route: string) => (await (await app.request(`/api/admin${route}`, { headers: adminHeaders })).json()) as Result;
const post = (app: App, route: string, data: unknown = {}) => app.request(`/api/admin${route}`, json(data, adminHeaders));
const drafts = async (app: App) => (await get<ManagedArticle[]>(app, "/articles")).filter((article) => article.status === "draft");

const fetchMock = vi.fn(respond);
beforeEach(() => vi.stubGlobal("fetch", fetchMock));
afterEach(() => {
  vi.unstubAllGlobals();
  fetchMock.mockReset().mockImplementation(respond);
});

test("viết một chủ đề thành bài nháp có nguồn, ảnh và lời nhắc cho người duyệt", async () => {
  const { ai, calls } = fakeAi(answer());
  const app = createTestApp({ ai });
  const response = await post(app, "/article-ideas/goi-y-01/write");
  expect(response.status).toBe(201);
  const article = (await response.json()) as ManagedArticle;
  expect(article).toMatchObject({ title: "Gừng trong bếp nhà bạn", status: "draft", aiWritten: true, issues: [], sources: [{ name: "Ginger | NCCIH", url: "https://www.nccih.nih.gov/health/ginger" }] });
  expect(article.body).toContain("## Lưu ý\n\n- Hỏi bác sĩ khi đang uống thuốc.\n- Dùng");
  expect(article.notes.join(" ")).toMatch(/không thấy trong nguồn.*4/);
  expect(article.image).toMatch(/^\/api\/articles\/images\/ai-/);
  expect((await app.request(article.image!)).headers.get("content-type")).toBe("image/jpeg");
  expect(calls[0]![1]!.content).toContain("Ginger is a plant");
  expect(calls[0]![1]!.content).not.toContain("bad()");
  expect((await app.request(`/api/articles/${article.slug}`)).status).toBe(404);
  expect((await get<ArticleQueue>(app, "/article-ideas")).ideas.map((idea) => idea.id)).not.toContain("goi-y-01");
});

test("bài phạm luật được viết lại, nếu vẫn sai thì lưu nháp kèm điểm cần sửa", async () => {
  const { ai, calls } = fakeAi(answer("Đây là thần dược."));
  const app = createTestApp({ ai });
  const article = (await (await post(app, "/article-ideas/goi-y-01/write")).json()) as ManagedArticle;
  expect(calls).toHaveLength(2);
  expect(calls[1]!.at(-1)!.content).toContain("thần dược");
  expect(article.issues.join(" ")).toContain("thần dược");
});

test("chủ đề không có link thì tự tìm nguồn trong MedlinePlus", async () => {
  const app = createTestApp({ ai: fakeAi(answer()).ai });
  const article = (await (await post(app, "/article-ideas/goi-y-05/write")).json()) as ManagedArticle;
  expect(article.sources).toEqual([{ name: "MedlinePlus: Test topic", url: "https://medlineplus.gov/test.html" }]);
});

test("không có nguồn thì không viết, và chủ đề ghi lại lý do", async () => {
  fetchMock.mockImplementation(async () => new Response("", { status: 500 }));
  const { ai, calls } = fakeAi(answer());
  const app = createTestApp({ ai });
  expect((await post(app, "/article-ideas/goi-y-01/write")).status).toBe(503);
  expect(calls).toHaveLength(0);
  expect(await drafts(app)).toEqual([]);
  expect((await get<ArticleQueue>(app, "/article-ideas")).ideas[0]).toMatchObject({ status: "failed", error: expect.stringContaining("nguồn") });
});

test("không theo chuyển hướng ra ngoài danh sách nguồn tin cậy", async () => {
  fetchMock.mockImplementation(async (url: string) => (url.includes("wsearch") ? new Response("<x/>") : new Response(null, { status: 302, headers: { location: "https://example.com/xau" } })));
  const app = createTestApp({ ai: fakeAi(answer()).ai });
  expect((await post(app, "/article-ideas/goi-y-01/write")).status).toBe(503);
  expect(fetchMock.mock.calls.map(([url]) => url).join(" ")).not.toContain("example.com");
});

test("chỉ nhận link nguồn từ trang tin cậy", async () => {
  const app = createTestApp();
  const idea = { topic: "an-uong", title: "Cách nấu hạt sen tại nhà", sourceUrls: ["https://who.int.example.com/a"] };
  const refused = await post(app, "/article-ideas", idea);
  expect(refused.status).toBe(400);
  expect(await refused.text()).toContain("sourceUrls");
  expect((await post(app, "/article-ideas", { ...idea, sourceUrls: ["https://www.who.int/a"] })).status).toBe(201);
});

test("gợi ý của AI bỏ chủ đề lạ và bài đã có", async () => {
  const app = createTestApp({ ai: fakeAi(IDEAS).ai });
  const before = (await get<ArticleQueue>(app, "/article-ideas")).ideas.length;
  const { ideas } = (await (await post(app, "/article-ideas/suggest")).json()) as ArticleQueue;
  const added = ideas.slice(before).map((idea) => idea.title);
  expect(added).toContain("Rửa rau quả đúng cách tại nhà");
  expect(added).not.toContain("Chủ đề lạ không dùng được");
});

test("chạy theo lịch: viết một bài mỗi lần, dừng khi còn 6 bài chưa duyệt", async () => {
  const db = newDb();
  const { ai } = fakeAi(answer());
  const app = createTestApp({ db, ai });
  await runSchedule({ db, ai });
  expect(await drafts(app)).toHaveLength(1);
  for (let run = 0; run < 7; run += 1) await runSchedule({ db, ai });
  expect(await drafts(app)).toHaveLength(6);
});

test("tắt tự viết thì lịch không làm gì", async () => {
  const db = newDb();
  const { ai, calls } = fakeAi(answer());
  const app = createTestApp({ db, ai });
  await app.request("/api/admin/article-ideas", json({ automatic: false }, adminHeaders, "PATCH"));
  await runSchedule({ db, ai });
  expect(calls).toHaveLength(0);
});

test("nơi không có AI vẫn chạy, chỉ báo là chưa dùng được", async () => {
  const app = createTestApp();
  expect((await get<ArticleQueue>(app, "/article-ideas")).available).toBe(false);
  expect((await post(app, "/article-ideas/goi-y-01/write")).status).toBe(503);
  await expect(runSchedule({ db: newDb() })).resolves.toBeUndefined();
});
