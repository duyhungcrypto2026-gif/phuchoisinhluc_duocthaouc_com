import type { Category, Product, ProductInput, ProductPage, ProductPatch, ProductQuery, Tag } from "../../../../shared/contracts";

export type ProductFilter = ProductQuery & { includeInactive?: boolean };

export interface CatalogRepository {
  listCategories(): Promise<Category[]>;
  listTags(): Promise<Tag[]>;
  findProducts(filter: ProductFilter): Promise<ProductPage>;
  findProduct(slug: string): Promise<Product | null>;
  /** Thêm mới, hoặc thay toàn bộ nội dung của sản phẩm cùng slug. */
  saveProduct(slug: string, input: ProductInput): Promise<void>;
  removeProduct(slug: string): Promise<void>;
  listAllTags(): Promise<Tag[]>;
  imageReferences(): Promise<string[]>;
  updateProduct(slug: string, patch: ProductPatch): Promise<void>;
}
