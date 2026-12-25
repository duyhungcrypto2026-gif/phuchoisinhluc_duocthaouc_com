import type { Category, Product, ProductInput, ProductPage, ProductPatch, ProductSort, ProductSummary, Tag } from "../../../../shared/contracts";
import type { Database, SqlValue } from "../../../kernel/database";
import { foldText } from "../../../../shared/text";
import type { CatalogRepository, ProductFilter } from "../application/ports";

type ProductRow = {
  slug: string;
  name: string;
  price: number;
  compare_at_price: number | null;
  images: string;
  summary: string;
  category_slug: string | null;
  tag_slugs: string | null;
  is_featured: number;
  is_active: number;
};

const TAGS = "(SELECT group_concat(tag_slug) FROM product_tags WHERE product_slug = p.slug) AS tag_slugs";
const SUMMARY_COLUMNS = `p.slug, p.name, p.price, p.compare_at_price, p.images, p.summary, p.category_slug, p.is_featured, p.is_active, ${TAGS}`;
const ORDER_BY: Record<ProductSort | "default", string> = {
  default: "p.is_featured DESC, p.name",
  "price-asc": "p.price, p.name",
  "price-desc": "p.price DESC, p.name",
};

const toSummary = (row: ProductRow): ProductSummary => ({
  slug: row.slug,
  name: row.name,
  price: row.price,
  compareAtPrice: row.compare_at_price !== null && row.compare_at_price > row.price ? row.compare_at_price : null,
  images: JSON.parse(row.images) as string[],
  summary: row.summary,
  categorySlug: row.category_slug,
  tagSlugs: row.tag_slugs?.split(",") ?? [],
  featured: row.is_featured === 1,
  active: row.is_active === 1,
});

export class SqlCatalogRepository implements CatalogRepository {
  constructor(private readonly db: Database) {}

  listCategories() {
    return this.db.all<Category>(
      `SELECT c.slug, c.name, c.image, (SELECT count(*) FROM products p WHERE p.category_slug = c.slug AND p.is_active = 1) AS productCount
       FROM categories c ORDER BY c.position`,
    );
  }

  listTags() {
    return this.db.all<Tag>(
      `SELECT slug, name FROM tags WHERE EXISTS (
         SELECT 1 FROM product_tags t JOIN products p ON p.slug = t.product_slug WHERE t.tag_slug = tags.slug AND p.is_active = 1
       ) ORDER BY position`,
    );
  }

  async findProducts(filter: ProductFilter): Promise<ProductPage> {
    const where: string[] = [];
    const params: SqlValue[] = [];
    const add = (sql: string, ...values: SqlValue[]) => {
      where.push(sql);
      params.push(...values);
    };
    if (!filter.includeInactive) add("p.is_active = 1");
    if (filter.category) add("p.category_slug = ?", filter.category);
    if (filter.tag) add("EXISTS (SELECT 1 FROM product_tags t WHERE t.product_slug = p.slug AND t.tag_slug = ?)", filter.tag);
    if (filter.featured !== undefined) add("p.is_featured = ?", Number(filter.featured));
    if (filter.slugs) add(filter.slugs.length ? `p.slug IN (${filter.slugs.map(() => "?").join(",")})` : "0", ...filter.slugs);
    for (const word of foldText(filter.q ?? "").split(" ").filter(Boolean).slice(0, 8)) add("instr(p.search_text, ?) > 0", word);

    const condition = where.length ? ` WHERE ${where.join(" AND ")}` : "";
    const [items, [count]] = await Promise.all([
      this.db.all<ProductRow>(`SELECT ${SUMMARY_COLUMNS} FROM products p${condition} ORDER BY ${ORDER_BY[filter.sort ?? "default"]} LIMIT ? OFFSET ?`, [
        ...params,
        filter.pageSize,
        (filter.page - 1) * filter.pageSize,
      ]),
      this.db.all<{ total: number }>(`SELECT count(*) AS total FROM products p${condition}`, params),
    ]);
    return { items: items.map(toSummary), total: count?.total ?? 0, page: filter.page, pageSize: filter.pageSize };
  }

  async findProduct(slug: string): Promise<Product | null> {
    const [row] = await this.db.all<ProductRow & { description: string }>(`SELECT ${SUMMARY_COLUMNS}, p.description FROM products p WHERE p.slug = ?`, [slug]);
    return row ? { ...toSummary(row), description: row.description } : null;
  }

  listAllTags() {
    return this.db.all<Tag>("SELECT slug, name FROM tags ORDER BY position");
  }

  async saveProduct(slug: string, input: ProductInput) {
    const [category] = input.categorySlug ? await this.db.all<{ name: string }>("SELECT name FROM categories WHERE slug = ?", [input.categorySlug]) : [];
    await this.db.batch([
      {
        sql: `INSERT INTO products (slug, name, price, images, summary, description, category_slug, search_text, is_featured, is_active) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          ON CONFLICT (slug) DO UPDATE SET name = excluded.name, price = excluded.price, images = excluded.images, summary = excluded.summary, description = excluded.description,
          category_slug = excluded.category_slug, search_text = excluded.search_text, is_featured = excluded.is_featured, is_active = excluded.is_active`,
        params: [slug, input.name, input.price, JSON.stringify(input.images), input.summary, input.description, input.categorySlug, foldText(`${input.name} ${category?.name ?? ""}`), Number(input.featured), Number(input.active)],
      },
      { sql: "DELETE FROM product_tags WHERE product_slug = ?", params: [slug] },
      ...[...new Set(input.tagSlugs)].map((tag) => ({ sql: "INSERT INTO product_tags (product_slug, tag_slug) VALUES (?, ?)", params: [slug, tag] })),
    ]);
  }

  async removeProduct(slug: string) {
    await this.db.batch([
      { sql: "DELETE FROM product_tags WHERE product_slug = ?", params: [slug] },
      { sql: "DELETE FROM products WHERE slug = ?", params: [slug] },
    ]);
  }

  async imageReferences() {
    return (await this.db.all<{ content: string }>("SELECT images || ' ' || description AS content FROM products")).map((row) => row.content);
  }

  async updateProduct(slug: string, patch: ProductPatch) {
    const columns: [string, SqlValue][] = [];
    if (patch.price !== undefined) columns.push(["price", patch.price]);
    if (patch.active !== undefined) columns.push(["is_active", Number(patch.active)]);
    if (patch.featured !== undefined) columns.push(["is_featured", Number(patch.featured)]);
    await this.db.batch([
      {
        sql: `UPDATE products SET ${columns.map(([name]) => `${name} = ?`).join(", ")} WHERE slug = ?`,
        params: [...columns.map(([, value]) => value), slug],
      },
    ]);
  }
}
