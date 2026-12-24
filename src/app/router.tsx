import { createBrowserRouter, Link, type RouteObject } from "react-router";
import { SHOP_ENABLED } from "../../shared/site";
import { CartPage } from "../features/cart/CartPage";
import { ProductListPage } from "../features/catalog/ProductListPage";
import { ProductPage } from "../features/catalog/ProductPage";
import { HomePage } from "../features/home/HomePage";
import { button } from "../shared/ui/button";
import { Loading, Notice } from "../shared/ui/Status";
import { usePageTitle } from "../shared/usePageTitle";
import { Layout } from "./Layout";

function NotFound() {
  usePageTitle("Không tìm thấy trang");
  return (
    <Notice title="Không tìm thấy trang này">
      <Link to="/san-pham" className={button.primary}>
        Xem sản phẩm
      </Link>
    </Notice>
  );
}

function Crash() {
  return (
    <Notice title="Trang gặp sự cố">
      <button type="button" onClick={() => location.reload()} className={button.primary}>
        Tải lại
      </button>
    </Notice>
  );
}

const shopRoutes: RouteObject[] = [
  { path: "/gio-hang", Component: CartPage },
  { path: "/dat-hang", lazy: async () => ({ Component: (await import("../features/checkout/CheckoutPage")).CheckoutPage }) },
  { path: "/dat-hang/hoan-tat", lazy: async () => ({ Component: (await import("../features/checkout/OrderPlacedPage")).OrderPlacedPage }) },
  { path: "/tra-cuu-don", lazy: async () => ({ Component: (await import("../features/orders/TrackOrderPage")).TrackOrderPage }) },
  { path: "/huong-dan-mua-hang", lazy: async () => ({ Component: (await import("../features/support/SupportPage")).SupportPage }) },
];

export const router = createBrowserRouter([
  {
    Component: Layout,
    ErrorBoundary: Crash,
    HydrateFallback: Loading,
    children: [
      { path: "/", Component: HomePage },
      { path: "/san-pham", Component: ProductListPage },
      { path: "/san-pham/:slug", Component: ProductPage },
      { path: "/bai-viet", lazy: async () => ({ Component: (await import("../features/articles/ArticleListPage")).ArticleListPage }) },
      { path: "/bai-viet/:slug", lazy: async () => ({ Component: (await import("../features/articles/ArticlePage")).ArticlePage }) },
      { path: "/video", lazy: async () => ({ Component: (await import("../features/videos/VideoPage")).VideoPage }) },
      { path: "/tim-kiem", lazy: async () => ({ Component: (await import("../features/search/SearchPage")).SearchPage }) },
      { path: "/lien-he", lazy: async () => ({ Component: (await import("../features/contact/ContactPage")).ContactPage }) },
      ...(SHOP_ENABLED ? shopRoutes : []),
      { path: "/quan-tri", lazy: async () => ({ Component: (await import("../features/admin/AdminPage")).AdminPage }) },
      { path: "*", Component: NotFound },
    ],
  },
]);
