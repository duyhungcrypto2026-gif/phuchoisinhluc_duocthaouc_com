import type { Category, Product, ProductPage, ProductPatch, ProductQuery, Tag } from "../../../../shared/contracts";

export type ProductFilter = ProductQuery & { includeInactive?: boolean };

export interface CatalogRepository {
  listCategories(): Promise<Category[]>;
  listTags(): Promise<Tag[]>;
  findProducts(filter: ProductFilter): Promise<ProductPage>;
  findProduct(slug: string): Promise<Product | null>;
  updateProduct(slug: string, patch: ProductPatch): Promise<void>;
}
