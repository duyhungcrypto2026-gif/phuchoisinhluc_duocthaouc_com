import { queryOptions } from "@tanstack/react-query";
import { queryKeys } from "../../../shared/queries";
import { api } from "../../shared/api";

export const articlesQuery = queryOptions({ queryKey: queryKeys.articles, queryFn: api.articles });
export const articleProductsQuery = (slug: string) => queryOptions({ queryKey: queryKeys.articleProducts(slug), queryFn: () => api.articleProducts(slug) });
export const articleQuery = (slug: string) => queryOptions({ queryKey: queryKeys.article(slug), queryFn: () => api.article(slug) });
