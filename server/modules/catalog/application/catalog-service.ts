import type { Product, ProductPage, ProductPatch, ProductQuery, PublicProduct, PublicProductPage, PublicProductSummary } from "../../../../shared/contracts";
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

  async updateProduct(slug: string, patch: ProductPatch) {
    if (!(await this.repository.findProduct(slug))) throw new AppError("not_found", "Không tìm thấy sản phẩm này.");
    await this.repository.updateProduct(slug, patch);
    return (await this.repository.findProduct(slug))!;
  }

  async getSellableProducts(slugs: string[]) {
    const { items } = await this.repository.findProducts({ slugs, page: 1, pageSize: 50 });
    return new Map(items.map((product) => [product.slug, product]));
  }
}
