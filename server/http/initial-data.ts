import { productQuerySchema } from "../../shared/contracts";
import { LIST_PAGE_SIZE } from "../../shared/constants";
import { HOME_PRODUCTS, queryKeys, readListFilter, type InitialData } from "../../shared/queries";
import { AppError } from "../kernel/errors";
import type { ArticleService } from "../modules/articles";
import type { CatalogService } from "../modules/catalog";
import type { StoreService } from "../modules/stores";
import type { SuggestionService } from "../modules/suggestions";

export type PageServices = { catalog: CatalogService; articles: ArticleService; stores: StoreService; suggestions: SuggestionService; shop: boolean };
type Loader = (services: PageServices, match: RegExpExecArray, url: URL) => Promise<InitialData>;

const LOADERS: [RegExp, Loader][] = [
  [
    /^\/$/,
    async ({ catalog, articles }) => {
      const [categories, products, list] = await Promise.all([catalog.listCategories(), catalog.findProducts({ page: 1, pageSize: HOME_PRODUCTS }), articles.listArticles()]);
      return [
        { key: queryKeys.categories, data: categories },
        { key: queryKeys.homeProducts, data: products },
        { key: queryKeys.articles, data: list },
      ];
    },
  ],
  [
    /^\/san-pham$/,
    async ({ catalog }, _, url) => {
      const filter = readListFilter(url.searchParams);
      const query = productQuerySchema.safeParse({ ...filter, pageSize: LIST_PAGE_SIZE });
      const [categories, tags, page] = await Promise.all([catalog.listCategories(), catalog.listTags(), query.success ? catalog.findProducts(query.data) : null]);
      return [
        { key: queryKeys.categories, data: categories },
        { key: queryKeys.tags, data: tags },
        ...(page ? [{ key: queryKeys.productList(filter), data: { pages: [page], pageParams: [1] } }] : []),
      ];
    },
  ],
  [
    /^\/san-pham\/([^/]+)$/,
    async ({ catalog }, match) => {
      const slug = decodeURIComponent(match[1]!);
      const [product, related, categories] = await Promise.all([catalog.getProduct(slug), catalog.findRelated(slug), catalog.listCategories()]);
      return [
        { key: queryKeys.product(slug), data: product },
        { key: queryKeys.relatedProducts(slug), data: related },
        { key: queryKeys.categories, data: categories },
      ];
    },
  ],
  [/^\/lien-he$/, async ({ stores }) => [{ key: queryKeys.stores, data: await stores.listStores() }]],
  [/^\/bai-viet$/, async ({ articles }) => [{ key: queryKeys.articles, data: await articles.listArticles() }]],
  [/^\/bai-viet\/([^/]+)$/, async ({ articles, suggestions }, match) => {
    const [article, list, products] = await Promise.all([articles.getArticle(match[1]!), articles.listArticles(), suggestions.forReader(match[1]!)]);
    return [
      { key: queryKeys.article(match[1]!), data: article },
      { key: queryKeys.articleProducts(match[1]!), data: products },
      { key: queryKeys.articles, data: list },
    ];
  }],
];

/** Dữ liệu của trang, nhúng vào HTML để trình duyệt hiện nội dung mà không phải gọi thêm API. */
export async function loadInitialData(url: URL, services: PageServices): Promise<InitialData> {
  const path = url.pathname.replace(/\/+$/, "") || "/";
  for (const [pattern, load] of LOADERS) {
    const match = pattern.exec(path);
    if (!match) continue;
    try {
      return await load(services, match, url);
    } catch (error) {
      // Thiếu dữ liệu nhúng thì giao diện tự gọi API và báo lỗi cho người xem.
      if (!(error instanceof AppError || error instanceof URIError)) console.error(error);
      return [];
    }
  }
  return [];
}
