import { CirclePlay, MapPin } from "lucide-react";
import { Link, NavLink, Outlet, ScrollRestoration, useLocation, useNavigate } from "react-router";
import { SHOP_ENABLED, site } from "../../shared/site";
import { CartNotice } from "../features/cart/CartNotice";
import { useCart } from "../features/cart/cart-store";
import { ContactButton } from "../features/stores/ContactButton";
import { SearchField } from "../shared/ui/SearchField";
import { button } from "../shared/ui/button";
import { SellerInfo } from "../shared/ui/SellerInfo";
import { BagIcon, BookIcon, GridIcon, HomeIcon, PhoneIcon } from "../shared/ui/icons";

function CartBadge() {
  const { count } = useCart();
  if (!count) return null;
  return <span className="absolute -right-2 -top-1.5 min-w-5 rounded-full bg-accent px-1 text-center text-xs font-bold leading-5 text-ink">{count > 99 ? "99+" : count}</span>;
}

const MENU = [
  { label: "Bài viết", to: "/bai-viet" },
  { label: "Video", to: "/video" },
  { label: "Sản phẩm", to: "/san-pham" },
  ...(SHOP_ENABLED ? [{ label: "Tra cứu đơn", to: "/tra-cuu-don" }] : []),
  { label: "Liên hệ", to: "/lien-he" },
];

const headerLink = ({ isActive }: { isActive: boolean }) => `flex min-h-11 items-center whitespace-nowrap font-bold hover:text-forest ${isActive ? "text-forest underline decoration-leaf decoration-2 underline-offset-8" : ""}`;

function Header() {
  const navigate = useNavigate();
  return (
    <>
      <div className="bg-forest pt-[env(safe-area-inset-top)] text-sm text-white">
        <div className="container-page flex min-h-11 items-center justify-between gap-4">
          <a href={site.phone.href} className="inline-flex min-h-11 items-center gap-2">
            <PhoneIcon className="size-4" />
            <span>
              Tư vấn: <strong className="tabular-nums">{site.phone.label}</strong>
            </span>
          </a>
          <Link to="/lien-he" className="inline-flex min-h-11 items-center gap-1.5 hover:underline">
            <MapPin className="size-4" aria-hidden />
            Tìm nơi bán
          </Link>
        </div>
      </div>
      <header className="sticky top-0 z-20 border-b border-line bg-white">
        <div className="container-page flex h-16 items-center gap-4 md:gap-8">
          <Link to="/" className="shrink-0">
            <img src="/images/logo.png" alt={site.name} width={257} height={118} className="h-11 w-auto md:h-12" />
          </Link>
          <SearchField label="Tìm bài viết và sản phẩm" placeholder="Tìm bài viết, sản phẩm" onSearch={(q) => q && void navigate(`/tim-kiem?q=${encodeURIComponent(q)}`)} className="ml-auto w-full max-w-md md:order-2 md:max-w-64 lg:max-w-80" />
          <nav aria-label="Menu chính" className="hidden items-center gap-5 md:flex lg:gap-6">
            {MENU.map((item) => (
              <NavLink key={item.to} to={item.to} className={headerLink}>
                {item.label}
              </NavLink>
            ))}
          </nav>
          {SHOP_ENABLED && (
            <Link to="/gio-hang" aria-label="Giỏ hàng" className="order-3 hidden size-11 shrink-0 place-items-center md:grid">
              <span className="relative">
                <BagIcon />
                <CartBadge />
              </span>
            </Link>
          )}
        </div>
      </header>
    </>
  );
}

const tabLink = ({ isActive }: { isActive: boolean }) => `flex h-tabbar flex-col items-center justify-center gap-0.5 text-xs ${isActive ? "font-bold text-forest" : "text-muted"}`;

function TabBar() {
  return (
    <nav aria-label="Menu nhanh" className="fixed inset-x-0 bottom-0 z-20 grid auto-cols-fr grid-flow-col border-t border-line bg-white pb-[env(safe-area-inset-bottom)] md:hidden">
      <NavLink to="/" className={tabLink}>
        <HomeIcon />
        Trang chủ
      </NavLink>
      <NavLink to="/bai-viet" className={tabLink}>
        <BookIcon />
        Bài viết
      </NavLink>
      {!SHOP_ENABLED && (
        <NavLink to="/video" className={tabLink}>
          <CirclePlay className="size-6" strokeWidth={1.75} aria-hidden />
          Video
        </NavLink>
      )}
      <NavLink to="/san-pham" className={tabLink}>
        <GridIcon />
        Sản phẩm
      </NavLink>
      {SHOP_ENABLED && (
        <NavLink to="/gio-hang" className={tabLink}>
          <span className="relative">
            <BagIcon />
            <CartBadge />
          </span>
          Giỏ hàng
        </NavLink>
      )}
      <NavLink to="/lien-he" className={tabLink}>
        <PhoneIcon />
        Liên hệ
      </NavLink>
    </nav>
  );
}

const footerLink = "flex min-h-11 items-center underline decoration-white/30 underline-offset-4 hover:decoration-white";

const PAGES = [
  { label: "Bài viết", to: "/bai-viet" },
  { label: "Video nấu ăn", to: "/video" },
  { label: "Sản phẩm", to: "/san-pham" },
  { label: "Liên hệ và nơi bán", to: "/lien-he" },
  ...(SHOP_ENABLED
    ? [
        { label: "Hướng dẫn mua hàng", to: "/huong-dan-mua-hang" },
        { label: "Tra cứu đơn hàng", to: "/tra-cuu-don" },
      ]
    : []),
];
const CHANNELS = [
  { label: `Gọi ${site.phone.label}`, href: site.phone.href },
  { label: "Nhắn Zalo", href: site.zalo },
  { label: "Gian hàng Shopee", href: site.shopee },
  { label: "Facebook", href: site.facebook },
  { label: "YouTube", href: site.youtube },
  { label: "Tải brochure", href: site.brochure },
];

/** Dải liên hệ cuối trang. Trang nơi bán và trang quản trị đã có sẵn nội dung này hoặc không cần. */
function ContactBand() {
  const { pathname } = useLocation();
  if (SHOP_ENABLED || pathname.startsWith("/lien-he") || pathname.startsWith("/quan-tri")) return <div className="mt-16" />;
  return (
    <section className="mt-16 border-t border-line bg-cream">
      <div className="container-page flex flex-col gap-5 py-8 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-2xl">Cần mua sản phẩm?</h2>
          <p className="mt-1">Trang này không bán trực tiếp. Hãy chọn cửa hàng gần bạn trong danh sách nơi bán.</p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-3">
          <ContactButton label="Xem nơi bán" />
          <a href={site.zalo} className={button.outline}>
            Nhắn Zalo
          </a>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className=" bg-ink text-white">
      <div className="container-page grid grid-cols-2 gap-x-6 gap-y-8 py-10 md:grid-cols-[1.5fr_1fr_1fr]">
        <div className="col-span-2 md:col-span-1">
          <p className="font-heading text-xl">{site.name}</p>
          <SellerInfo className="mt-2 text-white/80" />
          <p className="mt-2 max-w-md text-white/80">{site.healthNotice}</p>
        </div>
        <ul>
          {PAGES.map((link) => (
            <li key={link.to}>
              <Link to={link.to} className={footerLink}>
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
        <ul>
          {CHANNELS.map((link) => (
            <li key={link.href}>
              <a href={link.href} className={footerLink}>
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}

export function Layout() {
  return (
    <div className="flex min-h-dvh flex-col pb-[calc(var(--spacing-tabbar)+env(safe-area-inset-bottom))] md:pb-0">
      <a href="#noi-dung" className="sr-only focus:not-sr-only focus:absolute focus:z-30 focus:bg-white focus:p-3">
        Tới nội dung chính
      </a>
      <Header />
      {SHOP_ENABLED && <CartNotice />}
      <main id="noi-dung" className="flex-1">
        <Outlet />
      </main>
      <ContactBand />
      <Footer />
      <TabBar />
      <ScrollRestoration />
    </div>
  );
}
