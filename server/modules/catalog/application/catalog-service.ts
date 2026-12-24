import type { ProductPatch } from "../../../../shared/contracts";
import { AppError } from "../../../kernel/errors";
import type { CatalogRepository, ProductFilter } from "./ports";

export class CatalogService {
  constructor(private readonly repository: CatalogRepository) {}

  listCategories() {
    return this.repository.listCategories();
  }

  listTags() {
    return this.repository.listTags();
  }

  findProducts(filter: ProductFilter) {
    return this.repository.findProducts(filter);
  }

  async getProduct(slug: string) {
    const product = await this.repository.findProduct(slug);
    if (!product?.active) throw new AppError("not_found", "Không tìm thấy sản phẩm này.");
    return product;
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
