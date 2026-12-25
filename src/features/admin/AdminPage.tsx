import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState, type FormEvent } from "react";
import { SHOP_ENABLED } from "../../../shared/site";
import { adminApi, signIn } from "../../shared/api";
import { button } from "../../shared/ui/button";
import { Field } from "../../shared/ui/Field";
import { usePageTitle } from "../../shared/usePageTitle";
import { AiPanel } from "./AiPanel";
import { ArticlesPanel, articlesKey } from "./ArticlesPanel";
import { IdeasPanel } from "./IdeasPanel";
import { PhotoSettingsPanel } from "./PhotoSettingsPanel";
import { OrdersPanel, REFRESH_MS } from "./OrdersPanel";
import { ProductsPanel } from "./ProductsPanel";
import { StoresPanel } from "./StoresPanel";

const KEY = "phsl-admin-session";
type Tab = "articles" | "ideas" | "ai" | "photos" | "stores" | "products" | "orders";
const CONTENT_TABS: [Tab, string][] = [["articles", "Bài viết"], ["products", "Sản phẩm"], ["ideas", "Tự viết bài"], ["ai", "Model AI"], ["photos", "Kho ảnh"], ["stores", "Nơi bán"]];
const TABS: [Tab, string][] = SHOP_ENABLED ? [["orders", "Đơn hàng"], ...CONTENT_TABS] : [...CONTENT_TABS, ["orders", "Đơn hàng cũ"]];

export function AdminPage() {
  const queryClient = useQueryClient();
  const [token, setToken] = useState(() => localStorage.getItem(KEY));
  const [tab, setTab] = useState(TABS[0]![0]);
  const [article, setArticle] = useState<string | null>(null);
  const [product, setProduct] = useState<string | null>(null);
  const api = useMemo(() => {
    const expire = () => {
      localStorage.removeItem(KEY);
      queryClient.removeQueries({ queryKey: ["admin"] });
      setToken(null);
    };
    return adminApi(token ?? "", expire);
  }, [token, queryClient]);

  const waiting = useQuery({
    queryKey: ["admin", "orders", "waiting"],
    queryFn: () => api.orders({ status: "new", pageSize: 1 }),
    enabled: SHOP_ENABLED && Boolean(token),
    refetchInterval: REFRESH_MS,
    refetchIntervalInBackground: true,
    staleTime: 0,
  }).data?.total;
  const drafts = useQuery({ queryKey: articlesKey, queryFn: api.articles, enabled: Boolean(token) }).data?.filter((item) => item.status === "draft").length;
  usePageTitle(token && waiting ? `(${waiting}) Quản trị` : "Quản trị");

  if (!token)
    return (
      <SignIn
        onSuccess={(value) => {
          localStorage.setItem(KEY, value);
          setToken(value);
        }}
      />
    );

  const signOut = () => {
    localStorage.removeItem(KEY);
    queryClient.removeQueries({ queryKey: ["admin"] });
    setToken(null);
  };
  const choose = (name: Tab) => {
    setTab(name);
  };
  return (
    <div className="container-page pt-6 md:pt-10">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl">Quản trị</h1>
        <button type="button" onClick={signOut} className="min-h-11 text-forest underline underline-offset-4">
          Đăng xuất
        </button>
      </div>
      {/* Đang soạn bài hay sản phẩm thì giấu các tab, để không chạm nhầm mà mất phần chưa lưu. */}
      {article === null && product === null && (
        <div className="mt-4 flex gap-5 overflow-x-auto border-b border-line">
          {TABS.map(([name, label]) => (
            <button key={name} type="button" aria-pressed={tab === name} onClick={() => choose(name)} className={`min-h-12 shrink-0 border-b-2 ${tab === name ? "border-forest font-bold" : "border-transparent"}`}>
              {label}
              {name === "orders" && Boolean(waiting) && <span className="ml-2 rounded-full bg-accent px-2 py-0.5 text-sm font-bold">{waiting} chờ xác nhận</span>}
              {name === "articles" && Boolean(drafts) && <span className="ml-2 rounded-full bg-accent px-2 py-0.5 text-sm font-bold">{drafts} nháp</span>}
            </button>
          ))}
        </div>
      )}
      {tab === "articles" && <ArticlesPanel api={api} opened={article} onOpen={setArticle} />}
      {tab === "ideas" && (
        <IdeasPanel
          api={api}
          onOpenAi={() => choose("ai")}
          onOpenArticle={(slug) => {
            setArticle(slug);
            setTab("articles");
          }}
        />
      )}
      {tab === "stores" && <StoresPanel api={api} />}
      {tab === "products" && <ProductsPanel api={api} opened={product} onOpen={setProduct} />}
      {tab === "ai" && <AiPanel api={api} />}
      {tab === "photos" && <PhotoSettingsPanel api={api} />}
      {tab === "orders" && <OrdersPanel api={api} />}
    </div>
  );
}

function SignIn({ onSuccess }: { onSuccess(token: string): void }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setError("");
    try {
      onSuccess((await signIn({ email: String(form.get("email")), password: String(form.get("password")) })).token);
    } catch (problem) {
      setError((problem as Error).message);
      setBusy(false);
    }
  };
  return (
    <form onSubmit={submit} className="container-page grid max-w-sm gap-4 pt-10">
      <h1 className="text-3xl">Đăng nhập quản trị</h1>
      <Field name="email" label="Email" type="email" autoComplete="username" autoCapitalize="none" spellCheck={false} required />
      <Field name="password" label="Mật khẩu" type="password" autoComplete="current-password" required />
      {error && (
        <p role="alert" className="text-danger">
          {error}
        </p>
      )}
      <button type="submit" disabled={busy} className={button.primary}>
        Đăng nhập
      </button>
    </form>
  );
}
