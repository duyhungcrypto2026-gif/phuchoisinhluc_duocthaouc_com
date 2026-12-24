import { useQuery } from "@tanstack/react-query";
import { ARTICLE_TOPICS, type ArticleTopic } from "../../../shared/contracts";
import { LoadError, Loading } from "../../shared/ui/Status";
import { usePageTitle } from "../../shared/usePageTitle";
import { ArticleCard } from "./ArticleCard";
import { articlesQuery } from "./queries";

const topics = Object.entries(ARTICLE_TOPICS) as [ArticleTopic, string][];

export function ArticleListPage() {
  usePageTitle("Bài viết");
  const query = useQuery(articlesQuery);
  return (
    <div className="container-page pt-6 md:pt-10">
      <h1 className="text-3xl md:text-4xl">Bài viết</h1>
      {query.isPending && <Loading />}
      {query.isError && <LoadError error={query.error} onRetry={query.refetch} />}
      {query.isSuccess &&
        topics.map(([topic, name]) => (
          <section key={topic} className="mt-8 md:mt-12">
            <h2 className="border-b border-line pb-3 text-2xl">{name}</h2>
            <ul className="mt-5 grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
              {query.data
                .filter((article) => article.topic === topic)
                .map((article) => (
                  <li key={article.slug}>
                    <ArticleCard article={article} />
                  </li>
                ))}
            </ul>
          </section>
        ))}
    </div>
  );
}
