import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { ORDER_STATUS_LABELS, ORDER_TRANSITIONS } from "../../../shared/constants";
import type { Order, OrderStatus } from "../../../shared/contracts";
import type { adminApi } from "../../shared/api";
import { formatDate, formatPrice } from "../../shared/format";
import { button } from "../../shared/ui/button";
import { LoadError, Loading } from "../../shared/ui/Status";
import { Pager } from "./Pager";

export const REFRESH_MS = 30_000;
const ACTIONS: Record<OrderStatus, string> = { new: "", confirmed: "Xác nhận", shipping: "Giao hàng", done: "Hoàn tất", cancelled: "Huỷ đơn" };

export function OrdersPanel({ api }: { api: ReturnType<typeof adminApi> }) {
  const [status, setStatus] = useState<OrderStatus | "">("");
  const [page, setPage] = useState(1);
  const [q, setQ] = useState("");
  const query = useQuery({
    queryKey: ["admin", "orders", status, q, page],
    queryFn: () => api.orders({ status, q, page }),
    staleTime: 0,
    refetchInterval: REFRESH_MS,
    placeholderData: (previous) => previous,
  });
  const exportFile = useMutation({
    mutationFn: () => api.exportOrders({ status, q }),
    onSuccess: (file) => {
      const link = document.createElement("a");
      link.href = URL.createObjectURL(file);
      link.download = `don-hang-${new Date().toISOString().slice(0, 10)}.csv`;
      link.click();
      URL.revokeObjectURL(link.href);
    },
  });
  return (
    <section className="mt-5">
      <div className="flex flex-wrap gap-3">
        <input
          type="search"
          aria-label="Tìm đơn hàng"
          placeholder="Mã đơn, tên hoặc số điện thoại"
          value={q}
          maxLength={100}
          onChange={(event) => {
            setQ(event.target.value);
            setPage(1);
          }}
          className="h-12 w-full rounded-md border border-line px-4 sm:w-80"
        />
        <select
          aria-label="Lọc theo trạng thái"
          value={status}
          onChange={(event) => {
            setStatus(event.target.value as OrderStatus | "");
            setPage(1);
          }}
          className="h-12 rounded-md border border-line bg-white px-3"
        >
          <option value="">Mọi trạng thái</option>
          {Object.entries(ORDER_STATUS_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <button type="button" disabled={exportFile.isPending} onClick={() => exportFile.mutate()} className={button.outline}>
          Tải tệp Excel (CSV)
        </button>
      </div>
      {exportFile.isError && (
        <p role="alert" className="mt-3 text-danger">
          {exportFile.error.message}
        </p>
      )}
      {query.isPending && <Loading />}
      {query.isError && <LoadError error={query.error} onRetry={query.refetch} />}
      {query.data && (
        <>
          <ul className="mt-4 divide-y divide-line border-y border-line">
            {query.data.items.map((order) => (
              <OrderRow key={order.id} order={order} api={api} />
            ))}
          </ul>
          {query.data.total === 0 && <p className="py-10 text-center text-muted">{q || status ? "Không có đơn phù hợp." : "Chưa có đơn hàng nào."}</p>}
          <Pager {...query.data} onChange={setPage} />
        </>
      )}
    </section>
  );
}

function OrderRow({ order, api }: { order: Order; api: ReturnType<typeof adminApi> }) {
  const queryClient = useQueryClient();
  const change = useMutation({
    mutationFn: (status: OrderStatus) => api.changeStatus(order.id, status),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["admin", "orders"] }),
  });
  const request = (status: OrderStatus) => {
    if (status === "cancelled" && !window.confirm(`Huỷ đơn ${order.code}? Không thể mở lại đơn đã huỷ.`)) return;
    change.mutate(status);
  };
  return (
    <li className="grid gap-4 py-5 md:grid-cols-[1fr_1fr_auto]">
      <div>
        <p>
          <strong>{order.code}</strong> · {ORDER_STATUS_LABELS[order.status]}
        </p>
        <p className="text-muted">{formatDate(order.createdAt)}</p>
        <p className="mt-2">
          {order.customer.name},{" "}
          <a href={`tel:${order.customer.phone}`} className="text-forest underline underline-offset-4">
            {order.customer.phone}
          </a>
        </p>
        <p>{order.customer.address}</p>
        {order.customer.note && <p className="mt-1 text-muted">Ghi chú: {order.customer.note}</p>}
      </div>
      <div>
        <ul>
          {order.lines.map((line) => (
            <li key={line.slug}>
              {line.quantity} x {line.name}
            </li>
          ))}
        </ul>
        <strong className="mt-1 block tabular-nums">{formatPrice(order.total)}</strong>
      </div>
      <div className="flex flex-wrap content-start gap-2 md:w-40 md:flex-col">
        {ORDER_TRANSITIONS[order.status].map((status) => (
          <button key={status} type="button" disabled={change.isPending} onClick={() => request(status)} className={status === "cancelled" ? "min-h-12 px-3 text-danger underline underline-offset-4" : button.primary}>
            {ACTIONS[status]}
          </button>
        ))}
        {change.isError && (
          <p role="alert" className="text-danger">
            {change.error.message}
          </p>
        )}
      </div>
    </li>
  );
}
