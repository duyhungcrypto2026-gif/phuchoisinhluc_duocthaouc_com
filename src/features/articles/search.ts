import { ARTICLE_TOPICS } from "../../../shared/constants";
import type { ArticleSummary } from "../../../shared/contracts";
import { foldText } from "../../../shared/text";

/** Tìm không phân biệt dấu trong tiêu đề, tóm tắt và tên chủ đề. */
export function searchArticles(articles: ArticleSummary[], q: string) {
  const words = foldText(q).split(" ").filter(Boolean);
  return articles.filter((article) => {
    const text = foldText(`${article.title} ${article.summary} ${ARTICLE_TOPICS[article.topic]}`);
    return words.every((word) => text.includes(word));
  });
}
