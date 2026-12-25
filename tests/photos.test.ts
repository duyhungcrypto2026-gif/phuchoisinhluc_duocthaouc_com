import path from "node:path";
import vm from "node:vm";
import { afterEach, expect, test, vi } from "vitest";
import type { AiProvider } from "../server/kernel/ai";
import { openSqlite } from "../server/platform/node/sqlite-database";
import { placeImage, toRichDoc } from "../shared/rich-text";
import type { ArticlePhotos, ManagedArticle, PhotoSettings } from "../shared/contracts";
import { adminHeaders, createTestApp, json } from "./helpers";

const JPEG = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3, 4, 5]);
const KEY = "khoa-kho-anh-0123456789";
const SCRIPT_URL = "https://script.google.com/macros/s/AKfy-test/exec";
const ARTICLE = "cac-loai-dau-trong-bep";
type App = ReturnType<typeof createTestApp>;
const send = (app: App, route: string, method = "GET", data?: unknown) => app.request(`/api/admin${route}`, data === undefined ? { method, headers: adminHeaders } : json(data, adminHeaders, method));
const read = async <Result>(response: Response | Promise<Response>) => (await (await response).json()) as Result;
afterEach(() => void vi.unstubAllGlobals());

/** Drive giả, đủ các hàm mà đoạn mã Apps Script gọi. */
class FakeItem {
  children: FakeItem[] = [];
  constructor(readonly name: string, readonly parent: FakeItem | null, public content: Buffer | null, readonly id: string = crypto.randomUUID()) {}
  private list = (items: FakeItem[]) => ({ hasNext: () => items.length > 0, next: () => items.shift()! });
  getId = () => this.id;
  getName = () => this.name;
  getParents = () => this.list(this.parent ? [this.parent] : []);
  getFoldersByName = (name: string) => this.list(this.children.filter((item) => item.name === name && !item.content));
  getFilesByName = (name: string) => this.list(this.children.filter((item) => item.name === name && item.content));
  createFolder = (name: string) => this.add(new FakeItem(name, this, null));
  createFile = (file: string | { name: string; bytes: Buffer }, text = "") => this.add(typeof file === "string" ? new FakeItem(file, this, Buffer.from(text)) : new FakeItem(file.name, this, file.bytes));
  setContent = (text: string) => void (this.content = Buffer.from(text));
  getBlob = () => blob(this.content!);
  all = (): FakeItem[] => [this, ...this.children.flatMap((item) => item.all())];
  private add(item: FakeItem) {
    this.children.push(item);
    return item;
  }
}
type Blob = { name: string; bytes: Buffer; setName(value: string): Blob; getBytes(): Buffer };
const blob = (bytes: Buffer, name = ""): Blob => ({ name, bytes, setName: (value) => blob(bytes, value), getBytes: () => bytes });

function runScript(source: string, folderId: string) {
  const root = new FakeItem("Ảnh bài viết", null, null, folderId);
  const outside = new FakeItem("rieng-tu.jpg", new FakeItem("Khác", null, null), JPEG);
  const context = vm.createContext({
    DriveApp: { getFolderById: (id: string) => { if (id !== folderId) throw new Error("not found"); return root; }, getFileById: (id: string) => [...root.all(), outside].find((item) => item.id === id) },
    LockService: { getScriptLock: () => ({ waitLock: () => undefined, releaseLock: () => undefined }) },
    UrlFetchApp: { fetchAll: (requests: unknown[]) => requests.map(() => ({ getResponseCode: () => 200, getBlob: () => blob(JPEG) })) },
    Utilities: { base64Encode: (bytes: Buffer) => bytes.toString("base64"), base64Decode: (text: string) => Buffer.from(text, "base64"), newBlob: (bytes: Buffer) => blob(bytes) },
    ContentService: { MimeType: { JSON: "json" }, createTextOutput: (text: string) => ({ setMimeType: () => text }) },
  });
  vm.runInContext(source, context);
  const post = (body: string) => (context as unknown as { doPost(event: unknown): string }).doPost({ postData: { contents: body } });
  return { root, outside, post };
}

const pexelsPhoto = (id: number, alt = "red beans in a bowl") => ({ id, url: `https://www.pexels.com/photo/${id}/`, photographer: "An Tran", alt, src: { large2x: `https://images.pexels.com/photos/${id}/large.jpg`, medium: `https://images.pexels.com/photos/${id}/medium.jpg` } });
const pixabayPhoto = (id: number, tags = "bean, food") => ({ id, pageURL: `https://pixabay.com/photos/${id}/`, user: "minh", tags, webformatURL: `https://pixabay.com/get/${id}_640.jpg`, largeImageURL: `https://pixabay.com/get/${id}_1280.jpg` });

function internet(script?: { post(body: string): string }) {
  const calls: string[] = [];
  vi.stubGlobal("fetch", vi.fn(async (input: string | URL, init: RequestInit = {}) => {
    const url = new URL(String(input));
    calls.push(url.href);
    const page = Number(url.searchParams.get("page") ?? 1) * 1000 + (url.searchParams.get("query") ?? url.searchParams.get("q") ?? "").length * 20;
    if (url.hostname === "api.pexels.com") return Response.json({ photos: [pexelsPhoto(page, "smiling woman cooking"), pexelsPhoto(page + 1), pexelsPhoto(page + 2)] });
    if (url.pathname === "/api/") return Response.json({ hits: [pixabayPhoto(page + 3), pixabayPhoto(page + 4), pixabayPhoto(page + 5), pixabayPhoto(page + 6)] });
    if (url.hostname === "script.google.com") return new Response(script!.post(String(init.body)));
    return new Response(JPEG, { headers: { "content-type": "image/jpeg" } });
  }));
  return calls;
}

const ai = (answer: string): AiProvider => ({
  maxRedrawSize: 504,
  listModels: async () => [],
  write: async () => answer,
  draw: async () => ({ type: "image/jpeg", data: JPEG.toString("base64") }),
  redraw: async () => ({ type: "image/jpeg", data: JPEG.toString("base64") }),
});
const PLAN = "0 | red beans bowl\n4 | bean soup pot\n99 | nothing";

async function connected(app: App) {
  const { script } = await read<{ script: string }>(send(app, "/photo-settings/drive/script", "POST", { folder: "https://drive.google.com/drive/folders/thu-muc-thu-123?usp=drive_link" }));
  const drive = runScript(script, "thu-muc-thu-123");
  const calls = internet(drive);
  for (const provider of ["pexels", "pixabay"]) expect((await send(app, `/photo-settings/keys/${provider}`, "PUT", { key: KEY })).status).toBe(200);
  const settings = await read<PhotoSettings>(send(app, "/photo-settings/drive", "PUT", { url: SCRIPT_URL }));
  expect(settings.drive).toEqual({ folderName: "Ảnh bài viết", waiting: false });
  return { drive, calls };
}

test("tìm 3 ảnh cho mỗi vị trí, bỏ ảnh có người và lưu vào thư mục riêng của bài", async () => {
  const app = createTestApp({ ai: ai(PLAN) });
  const { drive } = await connected(app);
  const result = await read<ArticlePhotos & { notice: string }>(send(app, `/articles/${ARTICLE}/photos`, "POST", {}));
  expect(result).toMatchObject({ ready: true, driveFolder: "Ảnh bài viết", redrawSize: 504, notice: "" });
  expect(result.slots.map((slot) => [slot.label, slot.query, slot.photos.length])).toEqual([["Ảnh đầu bài", "red beans bowl", 3], ["Dùng loại nào cho món gì?", "bean soup pot", 3]]);
  expect(result.slots[0]!.photos.map((photo) => photo.provider)).toEqual(["pexels", "pexels", "pixabay"]);
  expect(result.slots.flatMap((slot) => slot.photos).every((photo) => photo.inDrive && photo.preview.startsWith("data:image/jpeg;base64,"))).toBe(true);

  const [home] = drive.root.children;
  expect(home!.name).toBe("Các loại đậu: chọn, ngâm và nấu đúng cách");
  expect(home!.children.map((item) => item.name)).toEqual(["0 Ảnh đầu bài", "1 Dùng loại nào cho món gì?", "nguon-anh.csv"]);
  expect(home!.children[0]!.children).toHaveLength(3);
  expect(home!.children[2]!.content!.toString()).toContain('"Pexels","An Tran","https://www.pexels.com/photo/');

  const file = await send(app, `/photos/${result.slots[0]!.photos[0]!.id}/file`);
  expect(file.headers.get("content-type")).toBe("image/jpeg");
  expect(Buffer.from(await file.arrayBuffer())).toEqual(JPEG);
  expect((await app.request(`/api/admin/photos/${result.slots[0]!.photos[0]!.id}/file`)).status).toBe(401);
});

test("tìm ảnh khác cho một vị trí thì ra ảnh mới và không đụng vị trí còn lại", async () => {
  const app = createTestApp({ ai: ai(PLAN) });
  await connected(app);
  const first = await read<ArticlePhotos>(send(app, `/articles/${ARTICLE}/photos`, "POST", {}));
  const second = await read<ArticlePhotos>(send(app, `/articles/${ARTICLE}/photos`, "POST", { slot: "cover" }));
  const pages = (photos: ArticlePhotos, index: number) => photos.slots[index]!.photos.map((photo) => photo.pageUrl);
  expect(pages(second, 1)).toEqual(pages(first, 1));
  expect(pages(second, 0).filter((url) => pages(first, 0).includes(url))).toEqual([]);
  expect((await send(app, `/articles/${ARTICLE}/photos`, "POST", { slot: "khong-co" })).status).toBe(404);
});

test("AI thiết kế lại tạo bản mới, giữ ảnh gốc và cất cả hai vào Drive", async () => {
  const app = createTestApp({ ai: ai(PLAN) });
  const { drive } = await connected(app);
  const { slots } = await read<ArticlePhotos>(send(app, `/articles/${ARTICLE}/photos`, "POST", {}));
  const id = slots[0]!.photos[0]!.id;
  const after = await read<ArticlePhotos>(send(app, `/photos/${id}/redesign`, "POST", { type: "image/jpeg", data: JPEG.toString("base64") }));
  const photo = after.slots[0]!.photos[0]!;
  expect(photo).toMatchObject({ id, preview: slots[0]!.photos[0]!.preview });
  expect(photo.redesign).toMatch(/^\/api\/media\/ai-/);
  expect((await app.request(photo.redesign!)).status).toBe(200);
  expect(drive.root.children[0]!.children[0]!.children.filter((item) => item.name.startsWith("ai-"))).toHaveLength(1);
  const article = (await read<ManagedArticle[]>(send(app, "/articles"))).find((item) => item.slug === ARTICLE)!;
  expect(article.image).not.toBe(photo.redesign);
});

test("chưa nối Drive hoặc không có AI vẫn tìm được ảnh, kèm lời nhắc", async () => {
  const app = createTestApp();
  internet();
  expect((await send(app, `/articles/${ARTICLE}/photos`, "POST", {})).status).toBe(503);
  await send(app, "/photo-settings/keys/pixabay", "PUT", { key: KEY });
  const result = await read<ArticlePhotos & { notice: string }>(send(app, `/articles/${ARTICLE}/photos`, "POST", {}));
  expect(result.slots).toHaveLength(4);
  expect(result.notice).toContain("Google Drive");
  expect(result.slots[0]!.photos[0]!.inDrive).toBe(false);
});

test("đoạn mã Drive từ chối khoá sai và tệp ngoài thư mục", async () => {
  const app = createTestApp();
  const { script } = await read<{ script: string }>(send(app, "/photo-settings/drive/script", "POST", { folder: "https://drive.google.com/drive/folders/thu-muc-thu-123" }));
  const { post, outside } = runScript(script, "thu-muc-thu-123");
  const secret = /SECRET = "(\w+)"/.exec(script)![1];
  expect(JSON.parse(post(JSON.stringify({ secret: "sai", action: "check" })))).toEqual({ error: "secret" });
  expect(JSON.parse(post(JSON.stringify({ secret, action: "read", id: outside.id })))).toEqual({ error: "outside" });
  expect((await send(app, "/photo-settings/drive/script", "POST", { folder: "https://example.com/folders/abc" })).status).toBe(400);
  expect((await send(app, "/photo-settings/drive", "PUT", { url: "https://example.com/exec" })).status).toBe(400);
});

test("khoá kho ảnh và khoá Drive được mã hoá khi lưu", async () => {
  const db = openSqlite(":memory:", path.resolve("migrations"));
  const app = createTestApp({ db });
  await connected(app);
  const stored = JSON.stringify(await db.all("SELECT * FROM photo_settings"));
  expect(stored).not.toContain(KEY);
  expect(stored).not.toContain("AKfy-test");
  expect(await (await send(app, "/photo-settings")).text()).not.toContain(KEY);
});

test("ảnh được đặt đúng mục, giữ nguồn khi lưu và hiện cho khách", async () => {
  const image = (src: string) => ({ type: "image", attrs: { src, credit: { name: "An / Pexels", url: "https://www.pexels.com/photo/1/" } } });
  const body = "Mở bài.\n\n## Một\n\nĐoạn một.\n\n## Hai\n\nĐoạn hai.";
  const once = placeImage(body, (heading) => heading === "Một", image("/api/media/a"));
  expect(toRichDoc(once).content.map((node) => node.type)).toEqual(["paragraph", "heading", "paragraph", "image", "heading", "paragraph"]);
  const twice = toRichDoc(placeImage(once, (heading) => heading === "Một", image("/api/media/b"))).content;
  expect(twice.filter((node) => node.type === "image").map((node) => node.attrs?.src)).toEqual(["/api/media/b"]);

  const app = createTestApp();
  const article = (await read<ManagedArticle[]>(send(app, "/articles"))).find((item) => item.slug === ARTICLE)!;
  const { topic, title, summary, sources } = article;
  const credit = { name: "An / Pexels", url: "https://www.pexels.com/photo/1/" };
  const input = { topic, title, summary, sources, status: "published", image: "/api/media/a", imageCredit: credit, body: placeImage(article.body, () => true, image("/api/media/a")) };
  expect((await send(app, `/articles/${ARTICLE}`, "PUT", input)).status).toBe(200);
  const shown = await read<{ imageCredit: unknown; body: string }>(app.request(`/api/articles/${ARTICLE}`));
  expect(shown.imageCredit).toEqual(credit);
  expect(shown.body).toContain("https://www.pexels.com/photo/1/");
});
