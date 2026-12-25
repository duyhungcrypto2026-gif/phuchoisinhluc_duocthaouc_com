import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { ARTICLE_TOPICS } from "../../../shared/constants";
import type { ManagedArticle } from "../../../shared/contracts";
import { foldText } from "../../../shared/text";
import type { AdminApi } from "../../shared/api";
import { button } from "../../shared/ui/button";
import { LoadError, Loading } from "../../shared/ui/Status";
import { ArticleCover } from "../articles/ArticleCover";
import { ArticleForm } from "./ArticleForm";
import { ContactClicksPanel } from "./ContactClicksPanel";

export const NEW_ARTICLE = "";
export const articlesKey = ["admin", "articles"];

type Filter = "all" | "draft" | "published";
/** opened: slug của bài đang sửa, NEW_ARTICLE khi viết bài mới, null khi xem danh sách. */
type Props = { api: AdminApi; opened: string | null; onOpen(slug: string | null): void };

export function ArticlesPanel({ api, opened, onOpen }: Props) {
  const [filter, setFilter] = useState<Filter>("all");
  const [q, setQ] = useState("");
  const [message, setMessage] = useState("");
  const query = useQuery({ queryKey: articlesKey, queryFn: api.articles, staleTime: 0 });
  if (query.isPending) return <Loading />;
  if (query.isError && !query.data) return <LoadError error={query.error} onRetry={query.refetch} />;

  const open = (slug: string | null) => {
    setMessage("");
    onOpen(slug);
    window.scrollTo(0, 0);
  };
  const article = opened ? query.data.find((item) => item.slug === opened) : undefined;
  if (opened === NEW_ARTICLE || article)
    return (
      <ArticleForm
        key={opened}
        api={api}
        article={article}
        onClose={(result) => {
          open(null);
          setMessage(result ?? "");
        }}
      />
    );

  const drafts = query.data.filter((item) => item.status === "draft").length;
  const filters: [Filter, string][] = [["all", `Tất cả (${query.data.length})`], ["draft", `Bản nháp (${drafts})`], ["published", `Đang hiện (${query.data.length - drafts})`]];
  const shown = query.data
    .filter((item) => (filter === "all" || item.status === filter) && foldText(item.title).includes(foldText(q)))
    .sort((a, b) => Number(b.status === "draft") - Number(a.status === "draft"));
  return (
    <section className="mt-5">
      {message && (
        <p role="status" className="mb-4 rounded-md bg-mist px-4 py-3">
          {message}
        </p>
      )}
      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={() => open(NEW_ARTICLE)} className={button.primary}>
          Viết bài mới
        </button>
        <input type="search" aria-label="Tìm bài viết" placeholder="Tìm theo tiêu đề" value={q} onChange={(event) => setQ(event.target.value)} className="h-12 w-full rounded-md border border-line px-4 sm:w-72" />
        <select aria-label="Lọc bài viết" value={filter} onChange={(event) => setFilter(event.target.value as Filter)} className="h-12 w-full rounded-md border border-line bg-white px-3 sm:w-auto">
          {filters.map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>
      <ContactClicksPanel api={api} />
      <ul className="mt-5 divide-y divide-line border-y border-line">
        {shown.map((item) => (
          <li key={item.slug}>
            <ArticleRow article={item} onOpen={() => open(item.slug)} />
          </li>
        ))}
      </ul>
      {!shown.length && <p className="py-10 text-center text-muted">Không có bài phù hợp.</p>}
    </section>
  );
}

function ArticleRow({ article, onOpen }: { article: ManagedArticle; onOpen(): void }) {
  const details = [ARTICLE_TOPICS[article.topic], article.aiWritten && "AI viết", article.builtIn && article.edited && "Đã sửa bản gốc"].filter(Boolean).join(" · ");
  return (
    <button type="button" onClick={onOpen} className="group flex w-full items-start gap-4 py-4 text-left">
      <ArticleCover article={article} sizes="7rem" className="max-w-28 shrink-0 rounded-md" />
      <span className="min-w-0 flex-1">
        <span className="block font-bold leading-snug group-hover:text-forest group-hover:underline">{article.title}</span>
        <span className="mt-0.5 block text-muted">{details}</span>
        {article.status === "draft" && (
          <span className="mt-1 flex flex-wrap gap-2 text-sm">
            <span className="rounded-full bg-accent px-2 py-0.5 font-bold">Bản nháp</span>
            {article.issues.length > 0 && <span className="py-0.5 text-danger">{article.issues.length} điểm cần sửa</span>}
          </span>
        )}
      </span>
    </button>
  );
}
