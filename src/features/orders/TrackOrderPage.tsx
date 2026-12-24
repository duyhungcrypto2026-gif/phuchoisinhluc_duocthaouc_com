import { useMutation } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { ORDER_STATUS_LABELS } from "../../../shared/constants";
import { orderLookupSchema, type OrderStatus, type OrderTracking } from "../../../shared/contracts";
import { site } from "../../../shared/site";
import { api, RequestError } from "../../shared/api";
import { formatDate } from "../../shared/format";
import { button } from "../../shared/ui/button";
import { Field } from "../../shared/ui/Field";
import { CheckIcon } from "../../shared/ui/icons";
import { OrderLines } from "../../shared/ui/OrderLines";
import { usePageTitle } from "../../shared/usePageTitle";
import { cartActions } from "../cart/cart-store";

export function TrackOrderPage() {
  usePageTitle("Tra cứu đơn hàng");
  const [params] = useSearchParams();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const lookup = useMutation({
    mutationFn: api.trackOrder,
    onError: (error) => setErrors(error instanceof RequestError ? error.fields : {}),
  });
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsed = orderLookupSchema.safeParse(Object.fromEntries(new FormData(event.currentTarget)));
    setErrors(Object.fromEntries(parsed.error?.issues.map((issue) => [String(issue.path[0]), issue.message]) ?? []));
    if (parsed.success) lookup.mutate(parsed.data);
  };
  return (
    <div className="container-page max-w-xl pt-6 md:pt-10">
      <h1 className="text-3xl md:text-4xl">Tra cứu đơn hàng</h1>
      <p className="mt-3 text-muted">Nhập mã đơn và số điện thoại bạn đã dùng khi đặt.</p>
      <form noValidate onSubmit={submit} className="mt-6 grid gap-5">
        <Field name="code" label="Mã đơn" defaultValue={params.get("ma") ?? ""} autoCapitalize="characters" autoComplete="off" spellCheck={false} placeholder="PH7K2M9QA" error={errors.code} />
        <Field name="phone" label="Số điện thoại" type="tel" inputMode="tel" autoComplete="tel" error={errors.phone} />
        {lookup.isError && (
          <p role="alert" className="font-bold text-danger">
            {lookup.error.message}
          </p>
        )}
        <button type="submit" disabled={lookup.isPending} className={button.primary}>
          {lookup.isPending ? "Đang tìm..." : "Xem đơn hàng"}
        </button>
      </form>
      {lookup.isSuccess && <Result order={lookup.data} />}
    </div>
  );
}

const STEPS: OrderStatus[] = ["new", "confirmed", "shipping", "done"];

function Result({ order }: { order: OrderTracking }) {
  const navigate = useNavigate();
  const reached = STEPS.indexOf(order.status);
  const reorder = () => {
    cartActions.add(Object.fromEntries(order.lines.map((line) => [line.slug, line.quantity])));
    void navigate("/gio-hang");
  };
  return (
    <section aria-label={`Đơn ${order.code}`} className="mt-10 border-t border-line pt-8">
      <h2 className="text-2xl">Đơn {order.code}</h2>
      <p className="mt-1 text-muted">Đặt lúc {formatDate(order.createdAt)}</p>
      {order.status === "cancelled" ? (
        <p className="mt-4 font-bold text-danger">{ORDER_STATUS_LABELS.cancelled}</p>
      ) : (
        <ol className="mt-5 grid gap-3">
          {STEPS.map((step, index) => (
            <li key={step} aria-current={index === reached ? "step" : undefined} className={`flex items-center gap-3 ${index === reached ? "font-bold" : index < reached ? "" : "text-muted"}`}>
              <span className={`grid size-6 shrink-0 place-items-center rounded-full border ${index <= reached ? "border-forest bg-forest text-white" : "border-line"}`}>{index <= reached && <CheckIcon className="size-4" />}</span>
              {ORDER_STATUS_LABELS[step]}
            </li>
          ))}
        </ol>
      )}
      <OrderLines receipt={order} />
      <div className="mt-6 flex flex-wrap gap-3">
        <button type="button" onClick={reorder} className={button.primary}>
          Đặt lại đơn này
        </button>
        <a href={site.phone.href} className={button.outline}>
          Gọi {site.phone.label}
        </a>
      </div>
    </section>
  );
}
