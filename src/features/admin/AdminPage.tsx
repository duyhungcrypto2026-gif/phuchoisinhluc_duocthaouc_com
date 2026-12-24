import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { SHOP_ENABLED } from "../../../shared/site";
import { adminApi } from "../../shared/api";
import { button } from "../../shared/ui/button";
import { usePageTitle } from "../../shared/usePageTitle";
import { OrdersPanel, REFRESH_MS } from "./OrdersPanel";
import { ProductsPanel } from "./ProductsPanel";
import { StoresPanel } from "./StoresPanel";

const KEY = "phsl-admin-token";
type Tab = "stores" | "products" | "orders";
const TABS: [Tab, string][] = SHOP_ENABLED
  ? [["orders", "Đơn hàng"], ["products", "Sản phẩm"], ["stores", "Nơi bán"]]
  : [["stores", "Nơi bán"], ["products", "Sản phẩm"], ["orders", "Đơn hàng cũ"]];

export function AdminPage() {
  const queryClient = useQueryClient();
  const [token, setToken] = useState(() => sessionStorage.getItem(KEY));
  const [tab, setTab] = useState(TABS[0]![0]);

  const waiting = useQuery({
    queryKey: ["admin", "orders", "waiting"],
    queryFn: () => adminApi(token!).orders({ status: "new", pageSize: 1 }),
    enabled: SHOP_ENABLED && Boolean(token),
    refetchInterval: REFRESH_MS,
    refetchIntervalInBackground: true,
    staleTime: 0,
  }).data?.total;
  usePageTitle(token && waiting ? `(${waiting}) Quản trị` : "Quản trị");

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
      <div className="mt-4 flex gap-5 overflow-x-auto border-b border-line">
        {TABS.map(([name, label]) => (
          <button key={name} type="button" aria-pressed={tab === name} onClick={() => setTab(name)} className={`min-h-12 shrink-0 border-b-2 ${tab === name ? "border-forest font-bold" : "border-transparent"}`}>
            {label}
            {name === "orders" && Boolean(waiting) && <span className="ml-2 rounded-full bg-accent px-2 py-0.5 text-sm font-bold">{waiting} chờ xác nhận</span>}
          </button>
        ))}
      </div>
      {tab === "stores" && <StoresPanel api={adminApi(token)} />}
      {tab === "products" && <ProductsPanel api={adminApi(token)} />}
      {tab === "orders" && <OrdersPanel api={adminApi(token)} />}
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
