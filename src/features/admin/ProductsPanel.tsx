import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import type { ProductPatch, ProductSummary } from "../../../shared/contracts";
import { SHOP_ENABLED } from "../../../shared/site";
import type { adminApi } from "../../shared/api";
import { button } from "../../shared/ui/button";
import { ProductImage } from "../../shared/ui/ProductImage";
import { LoadError, Loading } from "../../shared/ui/Status";
import { Pager } from "./Pager";

export function ProductsPanel({ api }: { api: ReturnType<typeof adminApi> }) {
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const query = useQuery({ queryKey: ["admin", "products", q, page], queryFn: () => api.products({ q, page, pageSize: 20 }), placeholderData: (previous) => previous });
  return (
    <section className="mt-5">
      <input
        type="search"
        aria-label="Tìm sản phẩm"
        placeholder="Tìm sản phẩm"
        value={q}
        maxLength={100}
        onChange={(event) => {
          setQ(event.target.value);
          setPage(1);
        }}
        className="h-12 w-full rounded-md border border-line px-4 sm:max-w-sm"
      />
      {query.isPending && <Loading />}
      {query.isError && <LoadError error={query.error} onRetry={query.refetch} />}
      {query.data && (
        <>
          <ul className="mt-4 divide-y divide-line border-y border-line">
            {query.data.items.map((product) => (
              <ProductRow key={`${product.slug}:${product.price}`} product={product} api={api} />
            ))}
          </ul>
          <Pager {...query.data} onChange={setPage} />
        </>
      )}
    </section>
  );
}

function ProductRow({ product, api }: { product: ProductSummary; api: ReturnType<typeof adminApi> }) {
  const queryClient = useQueryClient();
  const update = useMutation({
    mutationFn: (patch: ProductPatch) => api.updateProduct(product.slug, patch),
    onSuccess: () => queryClient.invalidateQueries(),
  });
  const savePrice = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const value = new FormData(event.currentTarget).get("price");
    if (value) update.mutate({ price: Number(value) });
  };
  return (
    <li className="grid gap-3 py-4 md:grid-flow-col md:grid-cols-[1fr] md:auto-cols-auto md:items-center md:gap-6">
      <div className="flex items-center gap-3">
        <div className="w-14 shrink-0">
          <ProductImage src={product.images[0]} alt="" sizes="3.5rem" className="rounded-md" />
        </div>
        <span>{product.name}</span>
      </div>
      {SHOP_ENABLED && (
        <form onSubmit={savePrice} className="flex gap-2">
          <input name="price" type="number" inputMode="numeric" required min={0} max={1_000_000_000} step={1} defaultValue={product.price} aria-label={`Giá ${product.name} (đồng)`} className="h-12 w-36 rounded-md border border-line px-3 tabular-nums" />
          <button type="submit" disabled={update.isPending} className={button.outline}>
            Lưu giá
          </button>
        </form>
      )}
      <div className="flex gap-5">
        <Toggle label={SHOP_ENABLED ? "Đang bán" : "Đang hiện"} checked={product.active} disabled={update.isPending} onChange={(active) => update.mutate({ active })} />
        <Toggle label="Nổi bật" checked={product.featured} disabled={update.isPending} onChange={(featured) => update.mutate({ featured })} />
      </div>
      {update.isError && (
        <p role="alert" className="text-danger">
          {update.error.message}
        </p>
      )}
    </li>
  );
}

function Toggle({ label, checked, disabled, onChange }: { label: string; checked: boolean; disabled: boolean; onChange(value: boolean): void }) {
  return (
    <label className="flex min-h-11 items-center gap-2">
      <input type="checkbox" checked={checked} disabled={disabled} onChange={(event) => onChange(event.target.checked)} className="size-5 accent-forest" />
      {label}
    </label>
  );
}
