import type { Category, Product, ProductPage, ProductPatch, Tag } from "../../../../shared/contracts";
import type { Database, SqlValue } from "../../../kernel/database";
import { foldText } from "../../../kernel/text";
import type { CatalogRepository, ProductFilter } from "../application/ports";

type ProductRow = {
  slug: string;
  name: string;
  price: number;
  compare_at_price: number | null;
  images: string;
  summary: string;
  description: string;
  category_slug: string | null;
  tag_slugs: string | null;
  is_featured: number;
  is_active: number;
};

const SELECT_PRODUCT = `SELECT p.*, (SELECT group_concat(tag_slug) FROM product_tags WHERE product_slug = p.slug) AS tag_slugs FROM products p`;

const toProduct = (row: ProductRow): Product => ({
  slug: row.slug,
  name: row.name,
  price: row.price,
  compareAtPrice: row.compare_at_price !== null && row.compare_at_price > row.price ? row.compare_at_price : null,
  images: JSON.parse(row.images) as string[],
  summary: row.summary,
  description: row.description,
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
      this.db.all<ProductRow>(`${SELECT_PRODUCT}${condition} ORDER BY p.is_featured DESC, p.name LIMIT ? OFFSET ?`, [
        ...params,
        filter.pageSize,
        (filter.page - 1) * filter.pageSize,
      ]),
      this.db.all<{ total: number }>(`SELECT count(*) AS total FROM products p${condition}`, params),
    ]);
    return { items: items.map(toProduct), total: count?.total ?? 0, page: filter.page, pageSize: filter.pageSize };
  }

  async findProduct(slug: string) {
    const [row] = await this.db.all<ProductRow>(`${SELECT_PRODUCT} WHERE p.slug = ?`, [slug]);
    return row ? toProduct(row) : null;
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
