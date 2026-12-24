import { keepPreviousData, useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router";
import { LIST_PAGE_SIZE } from "../../../shared/constants";
import { queryKeys, readListFilter } from "../../../shared/queries";
import { SHOP_ENABLED } from "../../../shared/site";
import { api } from "../../shared/api";
import { button } from "../../shared/ui/button";
import { PageHeader } from "../../shared/ui/PageHeader";
import { SearchField } from "../../shared/ui/SearchField";
import { LoadError, Loading } from "../../shared/ui/Status";
import { usePageTitle } from "../../shared/usePageTitle";
import { ProductGrid } from "./ProductCard";
import { categoriesQuery, tagsQuery } from "./queries";

type Filter = "danh-muc" | "nhom" | "q" | "sap-xep";

export function ProductListPage() {
  const [params, setParams] = useSearchParams();
  const filter = readListFilter(params);

  const { data: categories = [] } = useQuery(categoriesQuery);
  const { data: tags = [] } = useQuery(tagsQuery);
  const products = useInfiniteQuery({
    queryKey: queryKeys.productList(filter),
    queryFn: ({ pageParam }) => api.products({ ...filter, page: pageParam, pageSize: LIST_PAGE_SIZE }),
    initialPageParam: 1,
    getNextPageParam: ({ page, pageSize, total }) => (page * pageSize < total ? page + 1 : undefined),
    placeholderData: keepPreviousData,
  });

  const title = categories.find((category) => category.slug === filter.category)?.name ?? "Tất cả sản phẩm";
  usePageTitle(title);

  const update = (name: Filter, value: string) =>
    setParams((current) => {
      const next = new URLSearchParams(current);
      if (value) next.set(name, value);
      else next.delete(name);
      return next;
    }, { preventScrollReset: true });

  const items = products.data?.pages.flatMap((page) => page.items) ?? [];
  const total = products.data?.pages[0]?.total ?? 0;
  const chip = (active: boolean) => `min-h-11 shrink-0 whitespace-nowrap rounded-full border px-4 ${active ? "border-forest bg-forest font-bold text-white" : "border-line bg-white hover:border-forest"}`;

  return (
    <>
      <PageHeader title={title}>
      <div className={`mt-5 grid gap-3 ${SHOP_ENABLED ? "grid-cols-2 sm:grid-cols-[1fr_12rem_12rem]" : "sm:grid-cols-[1fr_12rem]"}`}>
        <SearchField label="Tìm sản phẩm" placeholder="Ví dụ: tamari" defaultValue={filter.q} onSearch={(value) => update("q", value)} className={SHOP_ENABLED ? "col-span-2 sm:col-span-1" : ""} />
        <select aria-label="Lọc theo nhóm" value={filter.tag ?? ""} onChange={(event) => update("nhom", event.target.value)} className="h-11 min-w-0 rounded-md border border-line bg-white px-3">
          <option value="">Mọi nhóm</option>
          {tags.map((tag) => (
            <option key={tag.slug} value={tag.slug}>
              {tag.name}
            </option>
          ))}
        </select>
        {SHOP_ENABLED && (
          <select aria-label="Sắp xếp" value={params.get("sap-xep") ?? ""} onChange={(event) => update("sap-xep", event.target.value)} className="h-11 min-w-0 rounded-md border border-line bg-white px-3">
            <option value="">Mặc định</option>
            <option value="gia-tang">Giá thấp đến cao</option>
            <option value="gia-giam">Giá cao đến thấp</option>
          </select>
        )}
      </div>

      <div role="group" aria-label="Danh mục" className="no-scrollbar -mx-4 mt-3 flex gap-2 overflow-x-auto px-4 py-1 sm:mx-0 sm:flex-wrap sm:px-0">
        <button type="button" aria-pressed={!filter.category} className={chip(!filter.category)} onClick={() => update("danh-muc", "")}>
          Tất cả
        </button>
        {categories.map((category) => (
          <button key={category.slug} type="button" aria-pressed={filter.category === category.slug} className={chip(filter.category === category.slug)} onClick={() => update("danh-muc", category.slug)}>
            {category.name}
          </button>
        ))}
      </div>
      </PageHeader>
      <div className="container-page">
      {products.isPending && <Loading />}
      {products.isError && <LoadError error={products.error} onRetry={products.refetch} />}
      {products.isSuccess && (
        <>
          <p role="status" className="mb-5 mt-6 text-muted">
            {total ? `${total} sản phẩm` : "Không có sản phẩm phù hợp. Hãy thử từ khác hoặc bỏ bớt bộ lọc."}
          </p>
          {!total && (
            <button type="button" onClick={() => setParams({})} className={button.outline}>
              Xem tất cả sản phẩm
            </button>
          )}
          <div className={products.isPlaceholderData ? "opacity-50" : ""}>
            <ProductGrid products={items} />
          </div>
          {products.hasNextPage && (
            <div className="mt-10 text-center">
              <button type="button" disabled={products.isFetchingNextPage} onClick={() => products.fetchNextPage()} className={button.outline}>
                {products.isFetchingNextPage ? "Đang tải..." : `Xem thêm ${Math.min(LIST_PAGE_SIZE, total - items.length)} sản phẩm`}
              </button>
            </div>
          )}
        </>
      )}
      </div>
    </>
  );
}
