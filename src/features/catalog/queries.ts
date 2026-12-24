import { queryOptions } from "@tanstack/react-query";
import { queryKeys } from "../../../shared/queries";
import { api } from "../../shared/api";

export const categoriesQuery = queryOptions({ queryKey: queryKeys.categories, queryFn: api.categories });
export const tagsQuery = queryOptions({ queryKey: queryKeys.tags, queryFn: api.tags });
export const productQuery = (slug: string) => queryOptions({ queryKey: queryKeys.product(slug), queryFn: () => api.product(slug) });
export const relatedQuery = (slug: string) => queryOptions({ queryKey: queryKeys.relatedProducts(slug), queryFn: () => api.related(slug) });
