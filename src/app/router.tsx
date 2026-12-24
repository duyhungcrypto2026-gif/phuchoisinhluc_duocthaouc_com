import { createBrowserRouter, Link } from "react-router";
import { ArticleListPage } from "../features/articles/ArticleListPage";
import { ArticlePage } from "../features/articles/ArticlePage";
import { CartPage } from "../features/cart/CartPage";
import { ProductListPage } from "../features/catalog/ProductListPage";
import { ProductPage } from "../features/catalog/ProductPage";
import { CheckoutPage } from "../features/checkout/CheckoutPage";
import { OrderPlacedPage } from "../features/checkout/OrderPlacedPage";
import { ContactPage } from "../features/contact/ContactPage";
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

export const router = createBrowserRouter([
  {
    Component: Layout,
    ErrorBoundary: Crash,
    HydrateFallback: Loading,
    children: [
      { path: "/", Component: HomePage },
      { path: "/san-pham", Component: ProductListPage },
      { path: "/san-pham/:slug", Component: ProductPage },
      { path: "/bai-viet", Component: ArticleListPage },
      { path: "/bai-viet/:slug", Component: ArticlePage },
      { path: "/gio-hang", Component: CartPage },
      { path: "/dat-hang", Component: CheckoutPage },
      { path: "/dat-hang/hoan-tat", Component: OrderPlacedPage },
      { path: "/lien-he", Component: ContactPage },
      { path: "/quan-tri", lazy: async () => ({ Component: (await import("../features/admin/AdminPage")).AdminPage }) },
      { path: "*", Component: NotFound },
    ],
  },
]);
