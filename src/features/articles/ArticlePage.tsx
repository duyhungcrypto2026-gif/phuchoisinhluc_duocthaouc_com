import { useQuery } from "@tanstack/react-query";
import { Link, useParams } from "react-router";
import { ARTICLE_TOPICS } from "../../../shared/contracts";
import { site } from "../../../shared/site";
import { RichText } from "../../shared/ui/RichText";
import { LoadError, Loading } from "../../shared/ui/Status";
import { usePageTitle } from "../../shared/usePageTitle";
import { articleQuery } from "./queries";

const formatDate = (date: string) => date.split("-").reverse().join("/");

export function ArticlePage() {
  const query = useQuery(articleQuery(useParams().slug!));
  usePageTitle(query.data?.title ?? "Bài viết");
  if (query.isPending) return <Loading />;
  if (query.isError) return <LoadError error={query.error} onRetry={query.refetch} />;
  const article = query.data;
  return (
    <article className="container-page max-w-[45rem] pt-4 md:pt-10">
      <Link to="/bai-viet" className="inline-flex min-h-11 items-center text-forest underline underline-offset-4">
        Bài viết
      </Link>
      <h1 className="text-3xl leading-tight md:text-4xl md:leading-tight">{article.title}</h1>
      <p className="mt-3 text-muted">
        {ARTICLE_TOPICS[article.topic]}, cập nhật {formatDate(article.updatedAt)}
      </p>
      {article.image && <img src={article.image} alt="" width={800} height={450} className="mt-6 aspect-video w-full rounded-md bg-mist object-cover" />}
      <p className="mt-6 rounded-md bg-mist px-4 py-3">{site.articleNotice}</p>
      <RichText text={article.body} />
      <section className="mt-10 border-t border-line pt-6">
        <h2 className="text-xl">Nguồn tham khảo</h2>
        <ul className="mt-2">
          {article.sources.map((source) => (
            <li key={source.url}>
              <a href={source.url} className="inline-flex min-h-11 items-center text-forest underline underline-offset-4">
                {source.name}
              </a>
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
}
