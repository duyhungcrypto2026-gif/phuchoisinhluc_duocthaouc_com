import { existsSync } from "node:fs";
import { mkdir, readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { z } from "zod";
import { foldText } from "../server/kernel/text";

const SOURCE = process.argv[2] ?? "https://phuchoisinhluc.vn";
const IMAGE_WIDTHS = { large: 800, small: 400 };
const EXCLUDED_TAGS = new Set(["ung-thu"]);

const termSchema = z.object({ slug: z.string(), name: z.string() });
const productsSchema = z.array(
  z.object({
    slug: z.string(),
    name: z.string(),
    prices: z.object({ price: z.coerce.number().int(), regular_price: z.coerce.number().int(), currency_code: z.literal("VND"), currency_minor_unit: z.literal(0) }),
    short_description: z.string(),
    description: z.string(),
    categories: z.array(termSchema),
    tags: z.array(termSchema),
    attributes: z.array(z.object({ name: z.string(), has_variations: z.boolean(), terms: z.array(z.object({ name: z.string() })) })),
    images: z.array(z.object({ src: z.url(), srcset: z.string() })),
  }),
);

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", hellip: "…", ndash: "–", mdash: "—" };
const decode = (text: string) =>
  text.replace(/&(#x?[\da-f]+|\w+);/gi, (whole, code: string) => {
    if (code[0] !== "#") return ENTITIES[code] ?? whole;
    return String.fromCodePoint(code[1]?.toLowerCase() === "x" ? parseInt(code.slice(2), 16) : Number(code.slice(1)));
  });

const toText = (html: string) =>
  decode(
    html
      .replace(/<(script|style|iframe)[\s\S]*?<\/\1>/gi, "")
      .replace(/\[\/?[a-z_]+[^\]]*\]/gi, "")
      .replace(/\s+/g, " ")
      .replace(/<li[^>]*>/gi, "\n- ")
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<\/?(p|div|h[1-6]|ul|ol|table|tr|blockquote)[^>]*>/gi, "\n\n")
      .replace(/<[^>]+>/g, ""),
  )
    .split("\n")
    .map((line) => line.replace(/\s+/g, " ").trim())
    .filter((line) => line !== "-")
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

const quote = (value: string | number | null) => (value === null ? "NULL" : typeof value === "number" ? String(value) : `'${value.replace(/'/g, "''")}'`);
const capitalize = (value: string) => value.charAt(0).toLocaleUpperCase("vi") + value.slice(1);

async function get(url: string) {
  const response = await fetch(url, { signal: AbortSignal.timeout(30_000) });
  if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`);
  return response;
}

function pickImage({ src, srcset }: { src: string; srcset: string }) {
  const candidates = [...srcset.matchAll(/(\S+)\s+(\d+)w/g)].map((match) => ({ url: match[1]!, width: Number(match[2]) }));
  const fitting = candidates.filter((candidate) => candidate.width <= IMAGE_WIDTHS.large).sort((a, b) => b.width - a.width);
  return fitting[0]?.url ?? src;
}

const products = productsSchema.parse(await (await get(`${SOURCE}/wp-json/wc/store/v1/products?per_page=100`)).json());
if (products.length === 100) throw new Error("Cửa hàng có từ 100 sản phẩm trở lên. Hãy thêm phân trang vào script này.");

const imageDir = path.resolve("public/images/products");
await mkdir(imageDir, { recursive: true });
const statements: string[] = [];
const tags = new Map<string, string>();
for (const product of products) for (const tag of product.tags) if (!EXCLUDED_TAGS.has(tag.slug)) tags.set(tag.slug, capitalize(decode(tag.name)));
[...tags].sort(([, a], [, b]) => a.localeCompare(b, "vi")).forEach(([slug, name], position) => {
  statements.push(`INSERT INTO tags (slug, name, position) VALUES (${quote(slug)}, ${quote(name)}, ${position}) ON CONFLICT (slug) DO UPDATE SET name = excluded.name, position = excluded.position;`);
});

async function saveImages(product: (typeof products)[number]) {
  const images: string[] = [];
  for (const [index, image] of product.images.slice(0, 5).entries()) {
    const url = pickImage(image);
    const name = `${product.slug}-${index + 1}`;
    const target = path.join(imageDir, `${name}.webp`);
    if (!existsSync(target)) {
      const original = sharp(Buffer.from(await (await get(url)).arrayBuffer()));
      const resize = (width: number) => original.clone().resize({ width, withoutEnlargement: true }).webp({ quality: 80 });
      await resize(IMAGE_WIDTHS.small).toFile(path.join(imageDir, `${name}-400.webp`));
      await resize(IMAGE_WIDTHS.large).toFile(target);
    }
    images.push(`/images/products/${name}.webp`);
  }
  return images;
}

const imagesOf = new Map<string, string[]>();
const queue = [...products];
await Promise.all(
  Array.from({ length: 4 }, async () => {
    for (let product = queue.shift(); product; product = queue.shift()) imagesOf.set(product.slug, await saveImages(product));
  }),
);

for (const product of products) {
  const images = imagesOf.get(product.slug)!;
  const name = decode(product.name).replace(/\s+/g, " ").trim();
  const { price, regular_price: regular } = product.prices;
  const values = [
    product.slug,
    name,
    price,
    regular > price ? regular : null,
    JSON.stringify(images),
    [
      toText(product.short_description),
      ...product.attributes
        .filter((attribute) => attribute.has_variations)
        .map((attribute) => `${decode(attribute.name)}: ${attribute.terms.map((term) => decode(term.name)).join(", ")}. Ghi lựa chọn vào phần ghi chú khi đặt hàng.`),
    ]
      .filter(Boolean)
      .join("\n"),
    toText(product.description),
    product.categories[0]?.slug ?? null,
    foldText(`${name} ${product.categories.map((category) => decode(category.name)).join(" ")} ${product.tags.map((tag) => decode(tag.name)).join(" ")}`),
  ];
  statements.push(
    `INSERT INTO products (slug, name, price, compare_at_price, images, summary, description, category_slug, search_text) VALUES (${values.map(quote).join(", ")}) ON CONFLICT (slug) DO UPDATE SET name = excluded.name, price = excluded.price, compare_at_price = excluded.compare_at_price, images = excluded.images, summary = excluded.summary, description = excluded.description, category_slug = excluded.category_slug, search_text = excluded.search_text;`,
    `DELETE FROM product_tags WHERE product_slug = ${quote(product.slug)};`,
    ...product.tags.filter((tag) => tags.has(tag.slug)).map((tag) => `INSERT INTO product_tags (product_slug, tag_slug) VALUES (${quote(product.slug)}, ${quote(tag.slug)});`),
  );
  console.log(name);
}

const last = Math.max(0, ...(await readdir("migrations")).map((name) => Number.parseInt(name, 10) || 0));
const file = `migrations/${String(last + 1).padStart(4, "0")}_import_products.sql`;
await writeFile(file, `${statements.join("\n")}\n`);
console.log(`\n${products.length} sản phẩm đã ghi vào ${file}`);
