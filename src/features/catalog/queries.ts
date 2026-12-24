import { queryOptions } from "@tanstack/react-query";
import { api } from "../../shared/api";

export const categoriesQuery = queryOptions({ queryKey: ["categories"], queryFn: api.categories });
export const tagsQuery = queryOptions({ queryKey: ["tags"], queryFn: api.tags });
export const productQuery = (slug: string) => queryOptions({ queryKey: ["product", slug], queryFn: () => api.product(slug) });
