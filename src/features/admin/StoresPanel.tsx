import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import type { Store, StoreInput } from "../../../shared/contracts";
import { RequestError, type adminApi } from "../../shared/api";
import { formatPhone } from "../../shared/format";
import { button } from "../../shared/ui/button";
import { Field } from "../../shared/ui/Field";
import { LoadError, Loading } from "../../shared/ui/Status";

type Api = ReturnType<typeof adminApi>;
const NEW = "new";

export function StoresPanel({ api }: { api: Api }) {
  const [editing, setEditing] = useState<string | null>(null);
  const query = useQuery({ queryKey: ["admin", "stores"], queryFn: api.stores, staleTime: 0 });
  if (query.isPending) return <Loading />;
  if (query.isError) return <LoadError error={query.error} onRetry={query.refetch} />;
  const areas = [...new Set(query.data.map((store) => store.area))];
  const close = () => setEditing(null);
  return (
    <section className="mt-5">
      {editing === NEW ? (
        <StoreForm api={api} areas={areas} onClose={close} />
      ) : (
        <button type="button" onClick={() => setEditing(NEW)} className={button.primary}>
          Thêm nơi bán
        </button>
      )}
      <ul className="mt-5 divide-y divide-line border-y border-line">
        {query.data.map((store) => (
          <li key={store.id} className="py-4">
            {editing === store.id ? <StoreForm api={api} areas={areas} store={store} onClose={close} /> : <StoreRow store={store} onEdit={() => setEditing(store.id)} />}
          </li>
        ))}
      </ul>
      {!query.data.length && <p className="py-10 text-center text-muted">Chưa có nơi bán nào.</p>}
    </section>
  );
}

function StoreRow({ store, onEdit }: { store: Store; onEdit(): void }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div>
        <p>
          <strong>{store.name}</strong> · {store.area}
          {!store.active && <span className="ml-2 rounded-full bg-mist px-2 py-0.5 text-sm">Đang ẩn</span>}
        </p>
        <p className="text-muted">{[store.address, store.phones.map(formatPhone).join(", "), store.website].filter(Boolean).join(" · ")}</p>
      </div>
      <button type="button" onClick={onEdit} aria-label={`Sửa ${store.name}`} className="min-h-11 shrink-0 px-2 font-bold text-forest underline underline-offset-4">
        Sửa
      </button>
    </div>
  );
}

function StoreForm({ api, areas, store, onClose }: { api: Api; areas: string[]; store?: Store; onClose(): void }) {
  const queryClient = useQueryClient();
  const done = {
    onSuccess: async () => {
      await queryClient.invalidateQueries();
      onClose();
    },
  };
  const save = useMutation({ mutationFn: (input: StoreInput) => (store ? api.updateStore(store.id, input) : api.addStore(input)), ...done });
  const remove = useMutation({ mutationFn: () => api.removeStore(store!.id), ...done });
  const error = save.error ?? remove.error;
  const fields = error instanceof RequestError ? error.fields : {};
  const busy = save.isPending || remove.isPending;

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const text = (name: string) => String(form.get(name) ?? "").trim();
    const website = text("website");
    save.mutate({
      name: text("name"),
      area: text("area"),
      address: text("address"),
      phones: text("phones").split(/[,;\n]/).map((phone) => phone.trim()).filter(Boolean),
      website: website && !/^[a-z]+:/i.test(website) ? `https://${website}` : website,
      note: text("note"),
      active: form.get("active") === "on",
    });
  };
  return (
    <form onSubmit={submit} noValidate className="grid gap-4 rounded-md bg-mist p-4 sm:grid-cols-2">
      <Field name="name" label="Tên" defaultValue={store?.name} error={fields.name} />
      <Field name="area" label="Khu vực" list="cac-khu-vuc" placeholder="Ví dụ: Đà Nẵng" defaultValue={store?.area} error={fields.area} />
      <datalist id="cac-khu-vuc">
        {areas.map((area) => (
          <option key={area} value={area} />
        ))}
      </datalist>
      <Field name="address" label="Địa chỉ" defaultValue={store?.address} error={fields.address} />
      <Field name="phones" label="Điện thoại (nhiều số cách nhau bằng dấu phẩy)" inputMode="text" defaultValue={store?.phones.join(", ")} error={Object.entries(fields).find(([key]) => key.startsWith("phones"))?.[1]} />
      <Field name="website" label="Trang bán hàng" inputMode="url" defaultValue={store?.website} error={fields.website} />
      <Field name="note" label="Ghi chú" defaultValue={store?.note} error={fields.note} />
      <label className="flex min-h-11 items-center gap-2 sm:col-span-2">
        <input type="checkbox" name="active" defaultChecked={store?.active ?? true} className="size-5 accent-forest" />
        Hiện cho khách xem
      </label>
      {error && (
        <p role="alert" className="text-danger sm:col-span-2">
          {error.message}
        </p>
      )}
      <div className="flex flex-wrap gap-3 sm:col-span-2">
        <button type="submit" disabled={busy} className={button.primary}>
          Lưu
        </button>
        <button type="button" disabled={busy} onClick={onClose} className={button.outline}>
          Bỏ qua
        </button>
        {store && (
          <button type="button" disabled={busy} onClick={() => window.confirm(`Xoá ${store.name}? Không thể khôi phục.`) && remove.mutate()} className="min-h-12 px-3 text-danger underline underline-offset-4">
            Xoá
          </button>
        )}
      </div>
    </form>
  );
}
