import { useQueryClient } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { adminApi } from "../../shared/api";
import { button } from "../../shared/ui/button";
import { usePageTitle } from "../../shared/usePageTitle";
import { OrdersPanel } from "./OrdersPanel";
import { ProductsPanel } from "./ProductsPanel";

const KEY = "phsl-admin-token";
const TABS = { orders: "Đơn hàng", products: "Sản phẩm" };

export function AdminPage() {
  usePageTitle("Quản trị");
  const queryClient = useQueryClient();
  const [token, setToken] = useState(() => sessionStorage.getItem(KEY));
  const [tab, setTab] = useState<keyof typeof TABS>("orders");

  if (!token)
    return (
      <SignIn
        onSuccess={(value) => {
          sessionStorage.setItem(KEY, value);
          setToken(value);
        }}
      />
    );

  const signOut = () => {
    sessionStorage.removeItem(KEY);
    queryClient.removeQueries({ queryKey: ["admin"] });
    setToken(null);
  };
  return (
    <div className="container-page pt-6 md:pt-10">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl">Quản trị</h1>
        <button type="button" onClick={signOut} className="min-h-11 text-forest underline underline-offset-4">
          Đăng xuất
        </button>
      </div>
      <div className="mt-4 flex gap-6 border-b border-line">
        {(Object.keys(TABS) as (keyof typeof TABS)[]).map((name) => (
          <button key={name} type="button" aria-pressed={tab === name} onClick={() => setTab(name)} className={`-mb-px min-h-12 border-b-2 ${tab === name ? "border-forest font-bold" : "border-transparent"}`}>
            {TABS[name]}
          </button>
        ))}
      </div>
      {tab === "orders" ? <OrdersPanel api={adminApi(token)} /> : <ProductsPanel api={adminApi(token)} />}
    </div>
  );
}

function SignIn({ onSuccess }: { onSuccess(token: string): void }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const token = String(new FormData(event.currentTarget).get("token")).trim();
    if (!/^[\x21-\x7e]+$/.test(token)) {
      setError("Mã quản trị không đúng.");
      return;
    }
    setBusy(true);
    try {
      await adminApi(token).orders({ pageSize: 1 });
      onSuccess(token);
    } catch (problem) {
      setError((problem as Error).message);
      setBusy(false);
    }
  };
  return (
    <form onSubmit={submit} className="container-page max-w-sm pt-10">
      <h1 className="text-3xl">Quản trị</h1>
      <label htmlFor="token" className="mb-1 mt-6 block font-bold">
        Mã quản trị
      </label>
      <input id="token" name="token" type="password" autoComplete="current-password" className="h-12 w-full rounded-md border border-line px-4" />
      {error && (
        <p role="alert" className="mt-2 text-danger">
          {error}
        </p>
      )}
      <button type="submit" disabled={busy} className={`mt-4 w-full ${button.primary}`}>
        Đăng nhập
      </button>
    </form>
  );
}
