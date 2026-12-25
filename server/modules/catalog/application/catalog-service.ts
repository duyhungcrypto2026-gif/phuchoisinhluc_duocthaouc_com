import type { Product, ProductInput, ProductPage, ProductPatch, ProductQuery, PublicProduct, PublicProductPage, PublicProductSummary } from "../../../../shared/contracts";
import { slugify } from "../../../../shared/text";
import { AppError } from "../../../kernel/errors";
import type { CatalogRepository } from "./ports";

function withoutPrice<T extends Pick<Product, "price" | "compareAtPrice">>({ price: _price, compareAtPrice: _compareAtPrice, ...rest }: T) {
  return rest;
}

export class CatalogService {
  constructor(
    private readonly repository: CatalogRepository,
    private readonly showPrices: boolean,
  ) {}

  listCategories() {
    return this.repository.listCategories();
  }

  listTags() {
    return this.repository.listTags();
  }

  async findProducts(query: ProductQuery): Promise<PublicProductPage> {
    if (this.showPrices) return this.repository.findProducts(query);
    const page = await this.repository.findProducts({ ...query, sort: undefined });
    return { ...page, items: page.items.map(withoutPrice) };
  }

  findAllProducts(query: ProductQuery): Promise<ProductPage> {
    return this.repository.findProducts({ ...query, includeInactive: true });
  }

  async getProduct(slug: string): Promise<PublicProduct> {
    const product = await this.repository.findProduct(slug);
    if (!product?.active) throw new AppError("not_found", "Không tìm thấy sản phẩm này.");
    return this.showPrices ? product : withoutPrice(product);
  }

  /** Các sản phẩm cùng danh mục, bắt đầu từ sản phẩm đứng ngay sau để mỗi trang gợi ý khác nhau. */
  async findRelated(slug: string, limit = 4): Promise<PublicProductSummary[]> {
    const { categorySlug } = await this.getProduct(slug);
    if (!categorySlug) return [];
    const { items } = await this.findProducts({ category: categorySlug, page: 1, pageSize: 50 });
    const position = items.findIndex((item) => item.slug === slug);
    return [...items.slice(position + 1), ...items.slice(0, position)].slice(0, limit);
  }

  /** Bản đầy đủ cho trang quản trị, gồm cả sản phẩm đang ẩn. */
  async getManagedProduct(slug: string): Promise<Product> {
    const product = await this.repository.findProduct(slug);
    if (!product) throw new AppError("not_found", "Không tìm thấy sản phẩm này.");
    return product;
  }

  /** Danh mục và nhãn để chọn khi soạn sản phẩm, gồm cả nhãn chưa có sản phẩm. */
  async getProductOptions() {
    const [categories, tags] = await Promise.all([this.repository.listCategories(), this.repository.listAllTags()]);
    return { categories, tags };
  }

  async createProduct(input: ProductInput): Promise<Product> {
    await this.checkGroups(input);
    const base = slugify(input.name).slice(0, 100).replace(/-$/, "") || "san-pham";
    let slug = base;
    for (let count = 2; await this.repository.findProduct(slug); count += 1) slug = `${base}-${count}`;
    await this.repository.saveProduct(slug, input);
    return this.getManagedProduct(slug);
  }

  /** Đường dẫn của sản phẩm giữ nguyên khi đổi tên, để link cũ không hỏng. */
  async replaceProduct(slug: string, input: ProductInput): Promise<Product> {
    await this.getManagedProduct(slug);
    await this.checkGroups(input);
    await this.repository.saveProduct(slug, input);
    return this.getManagedProduct(slug);
  }

  /** Đơn cũ giữ tên và giá riêng nên không bị ảnh hưởng. */
  async removeProduct(slug: string) {
    await this.getManagedProduct(slug);
    await this.repository.removeProduct(slug);
  }

  /** Mọi chỗ có thể nhắc tới một ảnh đã tải lên. */
  imageReferences() {
    return this.repository.imageReferences();
  }

  private async checkGroups({ categorySlug, tagSlugs }: ProductInput) {
    const { categories, tags } = await this.getProductOptions();
    if (categorySlug && !categories.some((category) => category.slug === categorySlug)) throw new AppError("invalid", "Danh mục này không còn.", { categorySlug: "Hãy chọn danh mục khác." });
    if (tagSlugs.some((slug) => !tags.some((tag) => tag.slug === slug))) throw new AppError("invalid", "Có nhãn không còn dùng được. Hãy tải lại trang.");
  }

  async updateProduct(slug: string, patch: ProductPatch) {
    await this.getManagedProduct(slug);
    await this.repository.updateProduct(slug, patch);
    return this.getManagedProduct(slug);
  }

  async getSellableProducts(slugs: string[]) {
    const { items } = await this.repository.findProducts({ slugs, page: 1, pageSize: 50 });
    return new Map(items.map((product) => [product.slug, product]));
  }
}
