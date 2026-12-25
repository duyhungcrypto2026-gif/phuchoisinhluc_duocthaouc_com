import { expect, test } from "vitest";
import type { AiProvider } from "../server/kernel/ai";
import type { ArticleProducts, ContactClicks, ManagedArticle, ManagedProductPicks, PublicProductPage } from "../shared/contracts";
import { toRichDoc } from "../shared/rich-text";
import { adminHeaders, createTestApp, json } from "./helpers";

type App = ReturnType<typeof createTestApp>;
const read = async <Result>(response: Response | Promise<Response>) => (await (await response).json()) as Result;
const products = (app: App, slug: string) => read<ArticleProducts>(app.request(`/api/articles/${slug}/products`));
const admin = (app: App, slug: string) => read<ManagedProductPicks>(app.request(`/api/admin/articles/${slug}/products`, { headers: adminHeaders }));
const save = (app: App, slug: string, mode: string, slugs: string[] = []) => app.request(`/api/admin/articles/${slug}/products`, json({ mode, slugs }, adminHeaders, "PUT"));

test("bài về nguyên liệu gợi ý đúng sản phẩm, đặt sau mục nhắc tới nguyên liệu và không có giá", async () => {
  const app = createTestApp({}, { shop: false });
  const { items, position } = await products(app, "cac-loai-dau-trong-bep");
  expect(items.map((item) => item.slug)).toEqual(["xich-tieu-dau-1kg"]);
  expect(items[0]).not.toHaveProperty("price");
  const article = await read<{ body: string }>(app.request("/api/articles/cac-loai-dau-trong-bep"));
  expect(toRichDoc(article.body).content[position!]?.type).toBe("heading");
});

test("bài về bệnh, trẻ nhỏ, thai kỳ và các chủ đề khác không bao giờ kèm sản phẩm", async () => {
  const app = createTestApp();
  const articles = await read<ManagedArticle[]>(app.request("/api/admin/articles", { headers: adminHeaders }));
  for (const article of articles.filter(({ topic }) => !["an-uong", "nguyen-lieu", "vao-bep"].includes(topic))) expect((await products(app, article.slug)).items, article.slug).toEqual([]);
  const sick = articles.find(({ topic }) => topic === "suc-khoe")!.slug;
  expect((await save(app, sick, "manual", ["organic-tamari"])).status).toBe(400);
  expect((await admin(app, sick)).blocked).toBeTruthy();
});

test("bài bớt muối không gợi ý gia vị mặn, không bài nào được chọn viên uống hay sữa", async () => {
  const app = createTestApp();
  const { options } = await admin(app, "bot-muoi-ma-van-ngon");
  expect(options.some(({ name }) => /miso|tamari|umeboshi/i.test(name))).toBe(false);
  const all = await read<PublicProductPage>(app.request("/api/products?pageSize=50"));
  const regulated = all.items.filter(({ name }) => /^viên |sữa dê/i.test(name)).map(({ slug }) => slug);
  expect(regulated.length).toBeGreaterThan(2);
  for (const slug of regulated) expect((await save(app, "cac-loai-dau-trong-bep", "manual", [slug])).status, slug).toBe(400);
  expect((await save(app, "cac-loai-dau-trong-bep", "manual", ["nhan-hat-mo-raw-1kg"])).status).toBe(400);
});

test("người quản trị chọn lại hoặc tắt gợi ý ở từng bài", async () => {
  const app = createTestApp();
  await save(app, "cac-loai-dau-trong-bep", "manual", ["bot-san-day-nguyen-chat"]);
  expect((await products(app, "cac-loai-dau-trong-bep")).items.map((item) => item.slug)).toEqual(["bot-san-day-nguyen-chat"]);
  await save(app, "cac-loai-dau-trong-bep", "off");
  expect((await products(app, "cac-loai-dau-trong-bep")).items).toEqual([]);
  await save(app, "cac-loai-dau-trong-bep", "auto");
  expect((await products(app, "cac-loai-dau-trong-bep")).items).toHaveLength(1);
});

test("AI chỉ được chọn trong những sản phẩm được phép", async () => {
  const ai = { listModels: async () => [], write: async () => "- xich-tieu-dau-1kg | Xích Tiểu Đậu\n2. vien-plum-ball-nhat-ban\nkhong-co-that\n`bot-san-day-nguyen-chat`" } as unknown as AiProvider;
  const app = createTestApp({ ai });
  expect(await read(app.request("/api/admin/articles/cac-loai-dau-trong-bep/products/suggest", json({}, adminHeaders)))).toEqual({ slugs: ["xich-tieu-dau-1kg", "bot-san-day-nguyen-chat"] });
});

test("đếm lượt bấm xem nơi bán, bỏ qua sản phẩm không có trong bài", async () => {
  const app = createTestApp();
  const click = (product: string) => app.request(`/api/articles/cac-loai-dau-trong-bep/products/${product}/clicks`, { method: "POST" });
  expect((await click("xich-tieu-dau-1kg")).status).toBe(204);
  await click("xich-tieu-dau-1kg");
  await click("organic-tamari");
  expect((await app.request("/api/admin/contact-clicks")).status).toBe(401);
  expect((await read<ContactClicks>(app.request("/api/admin/contact-clicks", { headers: adminHeaders }))).items).toEqual([{ article: "Các loại đậu: chọn, ngâm và nấu đúng cách", product: "Xích Tiểu Đậu 1kg", count: 2 }]);
});
