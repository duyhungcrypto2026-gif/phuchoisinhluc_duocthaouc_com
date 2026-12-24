import { useQuery } from "@tanstack/react-query";
import { Link, useSearchParams } from "react-router";
import { LIST_PAGE_SIZE } from "../../../shared/constants";
import { api } from "../../shared/api";
import { button } from "../../shared/ui/button";
import { PageHeader } from "../../shared/ui/PageHeader";
import { SearchField } from "../../shared/ui/SearchField";
import { SectionHeading } from "../../shared/ui/SectionHeading";
import { LoadError, Loading } from "../../shared/ui/Status";
import { usePageTitle } from "../../shared/usePageTitle";
import { ArticleGrid } from "../articles/ArticleCard";
import { articlesQuery } from "../articles/queries";
import { searchArticles } from "../articles/search";
import { ProductGrid } from "../catalog/ProductCard";

const SHOWN = 6;

export function SearchPage() {
  const [params, setParams] = useSearchParams();
  const q = params.get("q")?.trim() ?? "";
  usePageTitle("Tìm kiếm");
  const articles = useQuery({ ...articlesQuery, enabled: Boolean(q) });
  const products = useQuery({ queryKey: ["products", "search", q], queryFn: () => api.products({ q, pageSize: LIST_PAGE_SIZE }), enabled: Boolean(q) });
  const found = articles.data ? searchArticles(articles.data, q) : [];
  const total = products.data?.total ?? 0;
  const failed = articles.isError ? articles : products.isError ? products : null;
  const target = `?q=${encodeURIComponent(q)}`;
  return (
    <>
      <PageHeader title="Tìm kiếm">
        <SearchField label="Tìm bài viết và sản phẩm" placeholder="Bài viết, sản phẩm" defaultValue={q} onSearch={(value) => setParams(value ? { q: value } : {})} className="mt-4 max-w-xl" />
      </PageHeader>
      <div className="container-page">
        {q && failed && <LoadError error={failed.error!} onRetry={failed.refetch} />}
        {q && !failed && (articles.isPending || products.isPending) && <Loading />}
        {found.length > 0 && (
          <section className="mt-8">
            <SectionHeading title={`${found.length} bài viết`} to={found.length > SHOWN ? `/bai-viet${target}` : undefined} />
            <ArticleGrid articles={found.slice(0, SHOWN)} />
          </section>
        )}
        {total > 0 && (
          <section className="mt-12">
            <SectionHeading title={`${total} sản phẩm`} to={total > LIST_PAGE_SIZE ? `/san-pham${target}` : undefined} />
            <ProductGrid products={products.data!.items} />
          </section>
        )}
        {q && articles.isSuccess && products.isSuccess && !found.length && !total && (
          <div role="status" className="pt-8">
            <p className="text-lg">Không tìm thấy kết quả cho “{q}”. Hãy thử từ ngắn hơn.</p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link to="/bai-viet" className={button.primary}>
                Xem bài viết
              </Link>
              <Link to="/san-pham" className={button.outline}>
                Xem sản phẩm
              </Link>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
