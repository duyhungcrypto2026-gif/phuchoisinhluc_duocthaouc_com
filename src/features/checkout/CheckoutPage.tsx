import { useMutation } from "@tanstack/react-query";
import { useMemo, useState, type FormEvent, type InputHTMLAttributes } from "react";
import { Link, useNavigate } from "react-router";
import { customerSchema, type Customer } from "../../../shared/contracts";
import { api, RequestError } from "../../shared/api";
import { formatPrice } from "../../shared/format";
import { button } from "../../shared/ui/button";
import { LoadError, Loading, Notice } from "../../shared/ui/Status";
import { usePageTitle } from "../../shared/usePageTitle";
import { cartActions, useCartLines } from "../cart/cart-store";

type Fields = Partial<Record<keyof Customer, string>>;

export function CheckoutPage() {
  usePageTitle("Đặt hàng");
  const navigate = useNavigate();
  const { query, lines, isEmpty, unavailable, total } = useCartLines();
  const [errors, setErrors] = useState<Fields>({});
  const contents = lines.map(({ product, quantity }) => `${product.slug}:${quantity}:${product.price}`).join();
  const orderId = useMemo(() => ({ contents, id: crypto.randomUUID() }), [contents]).id;

  const order = useMutation({
    mutationFn: (customer: Customer) =>
      api.createOrder({ id: orderId, customer, items: lines.map(({ product, quantity }) => ({ slug: product.slug, quantity })), expectedTotal: total }),
    onSuccess: async (receipt) => {
      await navigate("/dat-hang/hoan-tat", { replace: true, state: receipt });
      cartActions.clear();
    },
    onError: (error) => {
      if (!(error instanceof RequestError)) return;
      if (error.status === 409) void query.refetch();
      setErrors(Object.fromEntries(Object.entries(error.fields).map(([path, message]) => [path.replace("customer.", ""), message])));
    },
  });

  if (isEmpty)
    return (
      <Notice title="Giỏ hàng đang trống">
        <Link to="/san-pham" className={button.primary}>
          Xem sản phẩm
        </Link>
      </Notice>
    );
  if (query.isPending) return <Loading />;
  if (query.isError) return <LoadError error={query.error} onRetry={query.refetch} />;
  if (unavailable.length || !lines.length)
    return (
      <Notice title="Giỏ hàng cần xem lại">
        <p className="mb-4">Có sản phẩm đã ngừng bán.</p>
        <Link to="/gio-hang" className={button.primary}>
          Về giỏ hàng
        </Link>
      </Notice>
    );

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const parsed = customerSchema.safeParse(Object.fromEntries(new FormData(form)));
    if (parsed.success) {
      setErrors({});
      order.mutate(parsed.data);
      return;
    }
    const found: Fields = {};
    for (const issue of parsed.error.issues) found[issue.path[0] as keyof Customer] ??= issue.message;
    setErrors(found);
    form.querySelector<HTMLElement>(`[name="${Object.keys(found)[0]}"]`)?.focus();
  };

  return (
    <div className="container-page pt-6 md:pt-10">
      <h1 className="text-3xl md:text-4xl">Đặt hàng</h1>
      <form noValidate onSubmit={submit} className="mt-6 grid items-start gap-8 lg:grid-cols-[1fr_24rem]">
        <div className="grid gap-5">
          <Field name="name" label="Họ và tên" autoComplete="name" error={errors.name} />
          <Field name="phone" label="Số điện thoại" type="tel" inputMode="tel" autoComplete="tel" error={errors.phone} />
          <Field name="address" label="Địa chỉ giao hàng" autoComplete="street-address" placeholder="Số nhà, đường, phường/xã, tỉnh/thành" error={errors.address} />
          <Field name="note" label="Ghi chú (không bắt buộc)" error={errors.note} />
        </div>
        <div className="rounded-md bg-mist p-5">
          <h2 className="text-xl">Đơn của bạn</h2>
          <ul className="mt-3 space-y-2">
            {lines.map(({ product, quantity }) => (
              <li key={product.slug} className="flex justify-between gap-4">
                <span>
                  {product.name} <span className="text-muted">x{quantity}</span>
                </span>
                <span className="tabular-nums">{formatPrice(product.price * quantity)}</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 flex items-baseline justify-between border-t border-line pt-4">
            Tạm tính <strong className="text-2xl tabular-nums">{formatPrice(total)}</strong>
          </p>
          <p className="mt-2 text-muted">Cửa hàng sẽ gọi cho bạn để xác nhận đơn, phí giao hàng và cách thanh toán.</p>
          {order.isError && (
            <p role="alert" className="mt-4 font-bold text-danger">
              {order.error.message}
            </p>
          )}
          <button type="submit" disabled={order.isPending || query.isFetching} className={`mt-4 w-full ${button.accent}`}>
            {order.isPending ? "Đang gửi..." : "Gửi đơn hàng"}
          </button>
        </div>
      </form>
    </div>
  );
}

function Field({ name, label, error, ...input }: { name: keyof Customer; label: string; error?: string } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <label htmlFor={name} className="mb-1 block font-bold">
        {label}
      </label>
      <input {...input} id={name} name={name} aria-invalid={Boolean(error)} aria-describedby={error ? `${name}-error` : undefined} className={`h-12 w-full rounded-md border px-4 ${error ? "border-danger" : "border-line"}`} />
      {error && (
        <p id={`${name}-error`} className="mt-1 text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
