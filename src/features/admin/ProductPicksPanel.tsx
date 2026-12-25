import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import type { ManagedProductPicks, ProductPicks } from "../../../shared/contracts";
import type { AdminApi } from "../../shared/api";
import { button } from "../../shared/ui/button";
import { LoadError, Loading } from "../../shared/ui/Status";

const MAX_PICKS = 3;
const MODES: [ProductPicks["mode"], string][] = [["auto", "Trang tự chọn theo nguyên liệu trong bài"], ["manual", "Tôi tự chọn"], ["off", "Không gợi ý ở bài này"]];

/** Sản phẩm hiện trong bài. Lưu riêng, không phụ thuộc nút lưu bài. */
export function ProductPicksPanel({ api, slug }: { api: AdminApi; slug: string }) {
  const query = useQuery({ queryKey: ["admin", "article-products", slug], queryFn: () => api.articleProducts(slug), staleTime: 0 });
  return (
    <details className="rounded-lg border border-line px-4 py-2 sm:px-5">
      <summary className="min-h-11 cursor-pointer content-center font-bold">Sản phẩm gợi ý trong bài</summary>
      {query.isPending ? <Loading /> : query.isError && !query.data ? <LoadError error={query.error} onRetry={query.refetch} /> : <Picker api={api} slug={slug} saved={query.data} />}
    </details>
  );
}

function Picker({ api, slug, saved }: { api: AdminApi; slug: string; saved: ManagedProductPicks }) {
  const queryClient = useQueryClient();
  const [picks, setPicks] = useState<ProductPicks>({ mode: saved.mode, slugs: saved.slugs });
  const save = useMutation({
    mutationFn: () => api.saveArticleProducts(slug, picks),
    onSuccess: (result) => {
      ask.reset();
      queryClient.setQueryData(["admin", "article-products", slug], result);
      void queryClient.invalidateQueries({ queryKey: ["article", slug] });
    },
  });
  const ask = useMutation({ mutationFn: () => api.suggestArticleProducts(slug), onSuccess: ({ slugs }) => slugs.length && setPicks({ mode: "manual", slugs }) });
  if (saved.blocked) return <p className="pb-3">{saved.blocked}</p>;
  const nameOf = (value: string) => saved.options.find((option) => option.slug === value)?.name ?? value;
  const changed = picks.mode !== saved.mode || picks.slugs.join() !== saved.slugs.join();
  const error = save.error ?? ask.error;
  return (
    <div className="grid gap-4 pb-4">
      <fieldset>
        <legend className="sr-only">Cách chọn sản phẩm</legend>
        {MODES.map(([mode, label]) => (
          <label key={mode} className="flex min-h-11 items-center gap-2">
            <input type="radio" name="product-mode" checked={picks.mode === mode} onChange={() => setPicks({ mode, slugs: mode === "manual" && !picks.slugs.length ? saved.automatic : picks.slugs })} className="size-5 shrink-0 accent-forest" />
            {label}
          </label>
        ))}
      </fieldset>
      {picks.mode === "auto" && <p className="text-muted">{saved.automatic.length ? `Theo bản đã lưu, bài sẽ hiện: ${saved.automatic.map(nameOf).join(", ")}.` : "Bài này chưa có nguyên liệu nào khớp với sản phẩm, nên không hiện gợi ý."}</p>}
      {picks.mode === "manual" && (
        <div className="grid gap-3">
          <ul className="grid gap-1">
            {picks.slugs.map((value) => (
              <li key={value} className="flex items-center justify-between gap-3">
                <span>{nameOf(value)}</span>
                <button type="button" aria-label={`Bỏ ${nameOf(value)}`} onClick={() => setPicks({ ...picks, slugs: picks.slugs.filter((item) => item !== value) })} className="min-h-11 px-2 text-danger underline underline-offset-4">
                  Bỏ
                </button>
              </li>
            ))}
          </ul>
          {picks.slugs.length < MAX_PICKS && (
            <select aria-label="Thêm sản phẩm" value="" onChange={(event) => setPicks({ ...picks, slugs: [...picks.slugs, event.target.value] })} className="h-12 w-full rounded-md border border-line bg-white px-3">
              <option value="">Thêm sản phẩm (tối đa {MAX_PICKS})</option>
              {saved.options.filter((option) => !picks.slugs.includes(option.slug)).map((option) => (
                <option key={option.slug} value={option.slug}>
                  {option.name}
                </option>
              ))}
            </select>
          )}
        </div>
      )}
      <div className="flex flex-wrap gap-3">
        <button type="button" disabled={!changed || save.isPending || (picks.mode === "manual" && !picks.slugs.length)} onClick={() => save.mutate()} className={button.outline}>
          Lưu gợi ý
        </button>
        <button type="button" disabled={ask.isPending} onClick={() => ask.mutate()} className="min-h-11 text-forest underline underline-offset-4">
          {ask.isPending ? "AI đang đọc bài" : "Nhờ AI chọn"}
        </button>
      </div>
      {ask.isSuccess && <p role="status">{ask.data.slugs.length ? "AI đã chọn xong. Xem lại rồi bấm Lưu gợi ý." : "AI không thấy sản phẩm nào hợp với bài này."}</p>}
      {save.isSuccess && !changed && <p role="status">Đã lưu gợi ý.</p>}
      {error && (
        <p role="alert" className="text-danger">
          {error.message}
        </p>
      )}
    </div>
  );
}
