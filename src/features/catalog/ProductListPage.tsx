import { keepPreviousData, useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { useEffect, useRef, type FormEvent } from "react";
import { useLocation, useSearchParams } from "react-router";
import { api } from "../../shared/api";
import { button } from "../../shared/ui/button";
import { SearchIcon } from "../../shared/ui/icons";
import { LoadError, Loading } from "../../shared/ui/Status";
import { usePageTitle } from "../../shared/usePageTitle";
import { ProductGrid } from "./ProductCard";
import { categoriesQuery, tagsQuery } from "./queries";

type Filter = "danh-muc" | "cong-dung" | "q";

export function ProductListPage() {
  const [params, setParams] = useSearchParams();
  const { hash, key } = useLocation();
  const searchInput = useRef<HTMLInputElement>(null);
  const filter = { category: params.get("danh-muc") ?? undefined, tag: params.get("cong-dung") ?? undefined, q: params.get("q") ?? undefined };

  const { data: categories = [] } = useQuery(categoriesQuery);
  const { data: tags = [] } = useQuery(tagsQuery);
  const products = useInfiniteQuery({
    queryKey: ["products", "list", filter],
    queryFn: ({ pageParam }) => api.products({ ...filter, page: pageParam, pageSize: 12 }),
    initialPageParam: 1,
    getNextPageParam: ({ page, pageSize, total }) => (page * pageSize < total ? page + 1 : undefined),
    placeholderData: keepPreviousData,
  });

  const title = categories.find((category) => category.slug === filter.category)?.name ?? "Tất cả sản phẩm";
  usePageTitle(title);
  useEffect(() => {
    if (hash === "#tim-kiem") searchInput.current?.focus();
  }, [hash, key]);

  const update = (name: Filter, value: string) =>
    setParams((current) => {
      const next = new URLSearchParams(current);
      if (value) next.set(name, value);
      else next.delete(name);
      return next;
    }, { preventScrollReset: true });
  const search = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    update("q", String(new FormData(event.currentTarget).get("q")).trim());
    searchInput.current?.blur();
  };

  const items = products.data?.pages.flatMap((page) => page.items) ?? [];
  const total = products.data?.pages[0]?.total ?? 0;
  const chip = (active: boolean) => `min-h-11 shrink-0 whitespace-nowrap rounded-full border px-4 ${active ? "border-forest bg-forest font-bold text-white" : "border-line hover:border-forest"}`;

  return (
    <div className="container-page pt-6 md:pt-10">
      <h1 className="text-3xl md:text-4xl">{title}</h1>

      <div className="mt-5 grid gap-3 sm:grid-cols-[1fr_14rem]">
        <form role="search" onSubmit={search} className="relative">
          <input key={filter.q} ref={searchInput} name="q" type="search" defaultValue={filter.q} maxLength={100} enterKeyHint="search" placeholder="Tìm theo tên, ví dụ: tamari" aria-label="Tìm sản phẩm" className="h-12 w-full rounded-md border border-line pl-4 pr-14" />
          <button type="submit" aria-label="Tìm" className="absolute right-0 top-0 grid size-12 place-items-center text-forest">
            <SearchIcon className="size-5" />
          </button>
        </form>
        <select aria-label="Lọc theo nhóm" value={filter.tag ?? ""} onChange={(event) => update("cong-dung", event.target.value)} className="h-12 rounded-md border border-line bg-white px-3">
          <option value="">Mọi nhóm</option>
          {tags.map((tag) => (
            <option key={tag.slug} value={tag.slug}>
              {tag.name}
            </option>
          ))}
        </select>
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

      {products.isPending && <Loading />}
      {products.isError && <LoadError error={products.error} onRetry={products.refetch} />}
      {products.isSuccess && (
        <>
          <p role="status" className="mb-5 mt-6 text-muted">
            {total ? `${total} sản phẩm` : "Không có sản phẩm phù hợp. Hãy thử từ khác hoặc bỏ bớt bộ lọc."}
          </p>
          <div className={products.isPlaceholderData ? "opacity-50" : ""}>
            <ProductGrid products={items} />
          </div>
          {products.hasNextPage && (
            <div className="mt-10 text-center">
              <button type="button" disabled={products.isFetchingNextPage} onClick={() => products.fetchNextPage()} className={button.outline}>
                {products.isFetchingNextPage ? "Đang tải..." : `Xem thêm ${Math.min(12, total - items.length)} sản phẩm`}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
