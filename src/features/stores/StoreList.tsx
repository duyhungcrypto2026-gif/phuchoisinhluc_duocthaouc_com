import { useQuery } from "@tanstack/react-query";
import { useId, useState } from "react";
import type { Store } from "../../../shared/contracts";
import { formatPhone } from "../../shared/format";
import { PhoneIcon } from "../../shared/ui/icons";
import { LoadError, Loading } from "../../shared/ui/Status";
import { storesQuery } from "./queries";

export function StoreList() {
  const query = useQuery(storesQuery);
  const selectId = useId();
  const [chosen, setChosen] = useState("");
  if (query.isPending) return <Loading />;
  if (query.isError) return <LoadError error={query.error} onRetry={query.refetch} />;

  const areas = [...new Set(query.data.map((store) => store.area))];
  const shown = areas.includes(chosen) ? [chosen] : areas;
  if (!areas.length) return <p className="py-6 text-muted">Danh sách nơi bán đang được cập nhật.</p>;
  return (
    <>
      <p className="text-muted">Hãy gọi trước khi đến để hỏi giờ mở cửa và sản phẩm còn hàng.</p>
      <label htmlFor={selectId} className="mb-1 mt-4 block font-bold">
        Khu vực
      </label>
      <select id={selectId} value={chosen} onChange={(event) => setChosen(event.target.value)} className="h-12 w-full rounded-md border border-line bg-white px-3 sm:w-72">
        <option value="">Tất cả khu vực</option>
        {areas.map((area) => (
          <option key={area}>{area}</option>
        ))}
      </select>
      {shown.map((area) => (
        <section key={area} className="mt-8">
          <h3 className="text-xl">{area}</h3>
          <ul className="mt-2 divide-y divide-line border-y border-line">
            {query.data
              .filter((store) => store.area === area)
              .map((store) => (
                <StoreItem key={store.id} store={store} />
              ))}
          </ul>
        </section>
      ))}
    </>
  );
}

const link = "inline-flex min-h-11 items-center gap-1.5 text-forest underline underline-offset-4";

function StoreItem({ store }: { store: Store }) {
  return (
    <li className="py-4">
      <p className="font-bold">{store.name}</p>
      {store.address && <p>{store.address}</p>}
      {store.note && <p className="text-muted">{store.note}</p>}
      <div className="flex flex-wrap gap-x-5">
        {store.phones.map((phone) => (
          <a key={phone} href={`tel:${phone}`} className={`font-bold tabular-nums ${link}`}>
            <PhoneIcon className="size-4" />
            {formatPhone(phone)}
          </a>
        ))}
        {store.address && (
          <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(store.address)}`} target="_blank" rel="noreferrer" className={link}>
            Chỉ đường
          </a>
        )}
        {store.website && (
          <a href={store.website} target="_blank" rel="noreferrer" className={link}>
            {new URL(store.website).hostname.replace(/^www\./, "")}
          </a>
        )}
      </div>
    </li>
  );
}
