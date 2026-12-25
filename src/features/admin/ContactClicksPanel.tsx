import { useQuery } from "@tanstack/react-query";
import type { AdminApi } from "../../shared/api";

/** Bài và sản phẩm nào khiến khách bấm Xem nơi bán. */
export function ContactClicksPanel({ api }: { api: AdminApi }) {
  const { data } = useQuery({ queryKey: ["admin", "contact-clicks"], queryFn: api.contactClicks, staleTime: 0 });
  if (!data) return null;
  return (
    <details className="mt-5 rounded-lg border border-line px-4 py-2 sm:px-5">
      <summary className="min-h-11 cursor-pointer content-center font-bold">
        Khách bấm Xem nơi bán: {data.items.reduce((sum, item) => sum + item.count, 0)} lượt trong {data.days} ngày
      </summary>
      {data.items.length ? (
        <ul className="divide-y divide-line">
          {data.items.map(({ article, product, count }) => (
            <li key={`${article}\n${product}`} className="flex items-baseline justify-between gap-4 py-3">
              <span>
                <span className="block font-bold">{product}</span>
                <span className="text-muted">{article}</span>
              </span>
              <span className="shrink-0 tabular-nums">{count} lượt</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="pb-3 text-muted">Chưa có lượt bấm nào từ các bài viết.</p>
      )}
    </details>
  );
}
