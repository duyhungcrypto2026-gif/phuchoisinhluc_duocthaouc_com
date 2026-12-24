import { queryOptions } from "@tanstack/react-query";
import { api } from "../../shared/api";

export const articlesQuery = queryOptions({ queryKey: ["articles"], queryFn: api.articles });
export const articleQuery = (slug: string) => queryOptions({ queryKey: ["article", slug], queryFn: () => api.article(slug) });
