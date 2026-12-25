import type { ArticleTopic, PublicProductSummary } from "../../../../shared/contracts";
import { MEDICAL_CLAIMS } from "../../../../shared/product-claims";
import { nodeText, toRichDoc, type RichNode } from "../../../../shared/rich-text";

export const MAX_SUGGESTIONS = 3;

export type ArticleText = { topic: ArticleTopic; title: string; summary: string; body: string };
type Item = Pick<PublicProductSummary, "name" | "summary" | "categorySlug">;

/**
 * Luật cứng, áp dụng cả khi người quản trị tự chọn: sản phẩm chỉ đi cùng bài về món ăn và nguyên liệu.
 * Đặt thực phẩm cạnh bài về bệnh, trẻ nhỏ hay thai kỳ dễ bị hiểu là quảng cáo chữa bệnh.
 */
const FOOD_TOPICS: readonly ArticleTopic[] = ["an-uong", "nguyen-lieu", "vao-bep"];
const SENSITIVE = /ung thư|tiểu đường|đái tháo đường|huyết áp|tim mạch|mỡ máu|cholesterol|gout|bệnh|mang thai|thai kỳ|bà bầu|cho con bú|ăn dặm|trẻ (?:nhỏ|em|sơ sinh)|cho bé|em bé|giảm cân/iu;
const LOW_SALT = /(?:bớt|ít|giảm) (?:muối|mặn)|natri/iu;
const SALTY = /miso|natto|tamari|nước tương|umeboshi|mơ muối|dashi|bột nêm|muối/iu;
/** Viên uống, men vi sinh và sữa cho trẻ có luật quảng cáo riêng. */
const REGULATED = /^viên |viên uống|probiotic|lợi khuẩn|sữa dê|sữa công thức|sữa bột/iu;
const REGULATED_CATEGORY = "thao-duoc-thien-nhien";
const CAUTION_SECTION = /lưu ý|cẩn thận|thận trọng|hạn chế|bác sĩ|đi khám|dị ứng|hóc nghẹn|khoa học nói|bệnh|nên tránh|có nên/iu;

const word = (terms: string) => new RegExp(`(?<![\\p{L}\\p{N}])(?:${terms})(?![\\p{L}\\p{N}])`, "giu");
/** Nguyên liệu nối bài viết với sản phẩm. Thêm sản phẩm loại mới thì thêm một dòng ở đây. */
const INGREDIENTS = [
  "gạo lứt",
  "ngũ cốc nguyên (?:hạt|cám)",
  "kiều mạch|soba",
  "miso",
  "tamari|nước tương",
  "umeboshi|mơ muối",
  "dashi|nấm đông cô|nấm hương",
  "natto",
  "amazake|cơm rượu",
  "đậu đỏ|xích tiểu đậu",
  "sắn dây",
  "rau má",
  "diếp cá",
  "mè đen|vừng đen",
  "mè|vừng",
  "hạnh nhân",
  "củ sen",
  "táo đỏ",
  "bồ công anh",
  "trà mu",
  "bancha|trà già",
  "canh dưỡng sinh|canh rau củ",
  "yến sào|tổ yến",
].map(word);
const count = (text: string, pattern: RegExp) => text.match(pattern)?.length ?? 0;

/** Lý do bài không được kèm sản phẩm, hoặc null khi được. */
export function blockReason({ topic, title, summary, body }: ArticleText): string | null {
  if (!FOOD_TOPICS.includes(topic)) return "Chỉ bài thuộc chủ đề Ăn uống cân bằng, Nguyên liệu và Vào bếp mới kèm sản phẩm.";
  const headings = sectionsOf(body).map((section) => section.heading).join("\n");
  if (SENSITIVE.test(`${title}\n${summary}`) || /chữa bệnh/iu.test(headings)) return "Bài nói về bệnh, trẻ nhỏ hoặc thai kỳ nên không kèm sản phẩm.";
  return null;
}

export function isSuitable(product: Item, article: Pick<ArticleText, "title" | "summary">): boolean {
  const text = `${product.name}\n${product.summary}`;
  if (product.categorySlug === REGULATED_CATEGORY || REGULATED.test(product.name) || REGULATED.test(product.summary) || MEDICAL_CLAIMS.test(text)) return false;
  return !(LOW_SALT.test(`${article.title}\n${article.summary}`) && SALTY.test(text));
}

type Section = { heading: string; text: string; end: number };
/** end: vị trí khối ngay sau mục này. */
function sectionsOf(body: string): Section[] {
  const blocks = toRichDoc(body).content;
  const isStart = (node: RichNode) => node.type === "heading" && node.attrs?.level !== 3;
  const sections: Section[] = [{ heading: "", text: "", end: blocks.length }];
  blocks.forEach((block, index) => {
    if (isStart(block)) {
      sections.at(-1)!.end = index;
      sections.push({ heading: nodeText(block), text: "", end: blocks.length });
    } else sections.at(-1)!.text += `\n${nodeText(block)}`;
  });
  return sections;
}

const MIN_SCORE = 3;
const NAME_BONUS = 2;

/** Chọn sản phẩm có nguyên liệu mà bài thật sự nói tới. Mỗi nguyên liệu chỉ lấy một sản phẩm. */
export function matchProducts<Product extends PublicProductSummary>(article: ArticleText, products: Product[]): Product[] {
  const sections = sectionsOf(article.body).filter((section) => !CAUTION_SECTION.test(section.heading));
  const candidates = products.filter((product) => isSuitable(product, article));
  const picks: { product: Product; score: number }[] = [];
  for (const ingredient of INGREDIENTS) {
    const score = 5 * count(article.title, ingredient) + 3 * count(article.summary, ingredient) + sections.reduce((sum, { heading, text }) => sum + 2 * count(heading, ingredient) + count(text, ingredient), 0);
    if (score < MIN_SCORE) continue;
    const best = candidates
      .map((product) => ({ product, fit: NAME_BONUS * Math.min(1, count(product.name, ingredient)) + Math.min(1, count(product.summary, ingredient)) }))
      .filter(({ fit }) => fit)
      .sort((a, b) => b.fit - a.fit)[0];
    if (best) picks.push({ product: best.product, score: score + (best.fit > 1 ? NAME_BONUS : 0) });
  }
  return [...new Set(picks.sort((a, b) => b.score - a.score).map(({ product }) => product))].slice(0, MAX_SUGGESTIONS);
}

/** Chỗ đặt thẻ trong bài: ngay sau mục đầu tiên nhắc tới nguyên liệu của sản phẩm. null khi không có chỗ hợp. */
export function placeOf(body: string, product: Item): number | null {
  const sections = sectionsOf(body);
  const text = `${product.name}\n${product.summary}`;
  const shared = INGREDIENTS.filter((ingredient) => count(text, ingredient));
  const found = sections.slice(0, -1).find((section) => section.heading && !CAUTION_SECTION.test(section.heading) && shared.some((ingredient) => count(`${section.heading}\n${section.text}`, ingredient)));
  return found?.end ?? null;
}
