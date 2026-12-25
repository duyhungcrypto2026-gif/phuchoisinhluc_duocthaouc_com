import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import type { ProductPatch, ProductSummary } from "../../../shared/contracts";
import { SHOP_ENABLED } from "../../../shared/site";
import type { AdminApi } from "../../shared/api";
import { button } from "../../shared/ui/button";
import { ProductImage } from "../../shared/ui/ProductImage";
import { LoadError, Loading } from "../../shared/ui/Status";
import { Pager } from "./Pager";
import { ProductForm } from "./ProductForm";
import { Toggle } from "./Toggle";

export const NEW_PRODUCT = "";

/** opened: slug của sản phẩm đang sửa, NEW_PRODUCT khi thêm mới, null khi xem danh sách. */
type Props = { api: AdminApi; opened: string | null; onOpen(slug: string | null): void };

export function ProductsPanel({ api, opened, onOpen }: Props) {
  const [message, setMessage] = useState("");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const query = useQuery({ queryKey: ["admin", "products", q, page], queryFn: () => api.products({ q, page, pageSize: 20 }), placeholderData: (previous) => previous });
  const product = useQuery({ queryKey: ["admin", "product", opened], queryFn: () => api.product(opened!), enabled: Boolean(opened), staleTime: 0, gcTime: 0 });
  const open = (slug: string | null) => {
    setMessage("");
    onOpen(slug);
    window.scrollTo(0, 0);
  };
  if (opened !== null) {
    if (opened && !product.data) return product.isError ? <LoadError error={product.error} onRetry={product.refetch} /> : <Loading />;
    return (
      <ProductForm
        key={opened}
        api={api}
        product={product.data}
        onClose={(result) => {
          open(null);
          setMessage(result ?? "");
        }}
      />
    );
  }
  return (
    <section className="mt-5">
      {message && (
        <p role="status" className="mb-4 rounded-md bg-mist px-4 py-3">
          {message}
        </p>
      )}
      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={() => open(NEW_PRODUCT)} className={button.primary}>
          Thêm sản phẩm
        </button>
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
          className="h-12 w-full rounded-md border border-line px-4 sm:w-72"
        />
      </div>
      {query.isPending && <Loading />}
      {query.isError && <LoadError error={query.error} onRetry={query.refetch} />}
      {query.data && (
        <>
          <ul className="mt-4 divide-y divide-line border-y border-line">
            {query.data.items.map((item) => (
              <ProductRow key={`${item.slug}:${item.price}`} product={item} api={api} onOpen={() => open(item.slug)} />
            ))}
          </ul>
          {!query.data.items.length && <p className="py-10 text-center text-muted">Không có sản phẩm phù hợp.</p>}
          <Pager {...query.data} onChange={setPage} />
        </>
      )}
    </section>
  );
}

function ProductRow({ product, api, onOpen }: { product: ProductSummary; api: AdminApi; onOpen(): void }) {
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
      <button type="button" onClick={onOpen} className="group flex items-center gap-3 text-left">
        <span className="w-14 shrink-0">
          <ProductImage src={product.images[0]} alt="" sizes="3.5rem" className="rounded-md" />
        </span>
        <span className="min-w-0">
          <span className="block font-bold leading-snug group-hover:text-forest group-hover:underline">{product.name}</span>
          <span className="text-forest underline underline-offset-4">Sửa</span>
        </span>
      </button>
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
