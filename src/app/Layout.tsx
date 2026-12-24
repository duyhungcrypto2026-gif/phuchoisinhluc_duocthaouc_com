import { Link, NavLink, Outlet, ScrollRestoration } from "react-router";
import { site } from "../../shared/site";
import { useCart } from "../features/cart/cart-store";
import { BagIcon, BookIcon, GridIcon, HomeIcon, PhoneIcon, SearchIcon } from "../shared/ui/icons";

function CartBadge() {
  const { count } = useCart();
  if (!count) return null;
  return <span className="absolute -right-2 -top-1.5 min-w-5 rounded-full bg-accent px-1 text-center text-xs font-bold leading-5 text-ink">{count > 99 ? "99+" : count}</span>;
}

const headerLink = ({ isActive }: { isActive: boolean }) => `flex min-h-11 items-center px-1 font-bold hover:text-forest ${isActive ? "text-forest underline decoration-leaf decoration-2 underline-offset-8" : ""}`;

function Header() {
  return (
    <header className="sticky top-0 z-20 border-b border-line bg-white pt-[env(safe-area-inset-top)]">
      <div className="container-page flex h-16 items-center gap-6">
        <Link to="/" className="mr-auto shrink-0">
          <img src="/images/logo.png" alt={site.name} width={257} height={118} className="h-12 w-auto" />
        </Link>
        <nav aria-label="Menu chính" className="hidden items-center gap-6 md:flex">
          <NavLink to="/" className={headerLink}>
            Trang chủ
          </NavLink>
          <NavLink to="/san-pham" className={headerLink}>
            Sản phẩm
          </NavLink>
          <NavLink to="/bai-viet" className={headerLink}>
            Bài viết
          </NavLink>
          <NavLink to="/lien-he" className={headerLink}>
            Liên hệ
          </NavLink>
        </nav>
        <Link to="/san-pham#tim-kiem" aria-label="Tìm sản phẩm" className="grid size-11 place-items-center md:-mr-4">
          <SearchIcon />
        </Link>
        <Link to="/gio-hang" aria-label="Giỏ hàng" className="hidden size-11 place-items-center md:grid">
          <span className="relative">
            <BagIcon />
            <CartBadge />
          </span>
        </Link>
      </div>
    </header>
  );
}

const tabLink = ({ isActive }: { isActive: boolean }) => `flex h-tabbar flex-col items-center justify-center gap-0.5 text-xs ${isActive ? "font-bold text-forest" : "text-muted"}`;

function TabBar() {
  return (
    <nav aria-label="Menu nhanh" className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-5 border-t border-line bg-white pb-[env(safe-area-inset-bottom)] md:hidden">
      <NavLink to="/" className={tabLink}>
        <HomeIcon />
        Trang chủ
      </NavLink>
      <NavLink to="/san-pham" className={tabLink}>
        <GridIcon />
        Sản phẩm
      </NavLink>
      <NavLink to="/bai-viet" className={tabLink}>
        <BookIcon />
        Bài viết
      </NavLink>
      <NavLink to="/gio-hang" className={tabLink}>
        <span className="relative">
          <BagIcon />
          <CartBadge />
        </span>
        Giỏ hàng
      </NavLink>
      <a href={site.phone.href} className={tabLink({ isActive: false })}>
        <PhoneIcon />
        Gọi đặt
      </a>
    </nav>
  );
}

function Footer() {
  return (
    <footer className="mt-16 bg-ink text-white">
      <div className="container-page grid gap-8 py-10 sm:grid-cols-2">
        <div>
          <p className="font-heading text-xl">{site.name}</p>
          <p className="mt-2 max-w-md text-white/80">{site.healthNotice}</p>
        </div>
        <ul className="grid grid-cols-2 gap-x-6 sm:justify-self-end">
          {[
            { label: `Gọi ${site.phone.label}`, href: site.phone.href },
            { label: "Nhắn Zalo", href: site.zalo },
            { label: "Gian hàng Shopee", href: site.shopee },
            { label: "Facebook", href: site.facebook },
            { label: "YouTube", href: site.youtube },
            { label: "Tải brochure", href: site.brochure },
          ].map((link) => (
            <li key={link.href}>
              <a href={link.href} className="flex min-h-11 items-center underline decoration-white/30 underline-offset-4 hover:decoration-white">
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
      <main id="noi-dung" className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <TabBar />
      <ScrollRestoration />
    </div>
  );
}
