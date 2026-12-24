import { site } from "../../../shared/site";
import { button } from "../../shared/ui/button";
import { usePageTitle } from "../../shared/usePageTitle";

export function ContactPage() {
  usePageTitle("Liên hệ");
  return (
    <div className="container-page pt-6 md:pt-10">
      <div className="max-w-xl">
        <h1 className="text-3xl md:text-4xl">Liên hệ</h1>
        <p className="mt-4 text-lg">Hotline bán hàng tại Việt Nam, dùng cả Zalo:</p>
        <p className="mt-1 font-heading text-4xl tabular-nums">{site.phone.label}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <a href={site.phone.href} className={button.primary}>
            Gọi ngay
          </a>
          <a href={site.zalo} className={button.outline}>
            Nhắn Zalo
          </a>
        </div>
        <ul className="mt-8 border-t border-line">
          {[
            { label: "Gian hàng Shopee", href: site.shopee },
            { label: "Facebook", href: site.facebook },
            { label: "YouTube", href: site.youtube },
          ].map((link) => (
            <li key={link.href} className="border-b border-line">
              <a href={link.href} className="flex min-h-14 items-center text-lg text-forest underline underline-offset-4">
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
