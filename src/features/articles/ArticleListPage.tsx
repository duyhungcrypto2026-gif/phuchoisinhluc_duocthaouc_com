import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router";
import { ARTICLE_TOPICS } from "../../../shared/constants";
import type { ArticleTopic } from "../../../shared/contracts";
import { button } from "../../shared/ui/button";
import { PageHeader } from "../../shared/ui/PageHeader";
import { SearchField } from "../../shared/ui/SearchField";
import { LoadError, Loading } from "../../shared/ui/Status";
import { usePageTitle } from "../../shared/usePageTitle";
import { ArticleGrid } from "./ArticleCard";
import { articlesQuery } from "./queries";
import { searchArticles } from "./search";

const topics = Object.entries(ARTICLE_TOPICS) as [ArticleTopic, string][];
const isTopic = (value: string): value is ArticleTopic => value in ARTICLE_TOPICS;

export function ArticleListPage() {
  const [params, setParams] = useSearchParams();
  const q = params.get("q") ?? "";
  const chosen = params.get("chu-de") ?? "";
  const topic = isTopic(chosen) ? chosen : null;
  usePageTitle(topic ? ARTICLE_TOPICS[topic] : "Bài viết");
  const query = useQuery(articlesQuery);

  const update = (name: "q" | "chu-de", value: string) =>
    setParams((current) => {
      const next = new URLSearchParams(current);
      if (value) next.set(name, value);
      else next.delete(name);
      return next;
    }, { preventScrollReset: true });

  const found = searchArticles(query.data ?? [], q);
  const shown = topic ? found.filter((article) => article.topic === topic) : found;
  const tiles: [string, string, number][] = [["", "Tất cả bài viết", found.length], ...topics.map(([key, name]): [string, string, number] => [key, name, found.filter((article) => article.topic === key).length])];
  return (
    <>
      <PageHeader title="Bài viết" lead="Ăn uống, nấu nướng, vận động, nghỉ ngơi và kiến thức sức khỏe có dẫn nguồn.">
        <SearchField label="Tìm bài viết" placeholder="Ví dụ: gạo lứt, tim mạch" defaultValue={q} onSearch={(value) => update("q", value)} className="mt-5 max-w-xl" />
        <div role="group" aria-label="Chủ đề" className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {tiles.map(([key, name, count]) => {
            const active = (topic ?? "") === key;
            return (
              <button key={key} type="button" aria-pressed={active} onClick={() => update("chu-de", key)} className={`rounded-md border px-4 py-3 text-left ${active ? "border-forest bg-forest text-white" : "border-line bg-white hover:border-forest"}`}>
                <span className="block font-bold leading-snug">{name}</span>
                <span className={active ? "text-white/85" : "text-muted"}>{count} bài</span>
              </button>
            );
          })}
        </div>
      </PageHeader>
      <div className="container-page pt-8">
        {query.isPending && <Loading />}
        {query.isError && <LoadError error={query.error} onRetry={query.refetch} />}
        {query.isSuccess && <ArticleGrid articles={shown} />}
        {query.isSuccess && !shown.length && (
          <div role="status">
            <p className="text-muted">Không có bài viết phù hợp. Hãy thử từ khác.</p>
            <button type="button" onClick={() => setParams({})} className={`mt-4 ${button.outline}`}>
              Xem tất cả bài viết
            </button>
          </div>
        )}
      </div>
    </>
  );
}
