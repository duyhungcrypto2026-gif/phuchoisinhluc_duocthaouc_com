import { site } from "../../../shared/site";
import { button } from "../../shared/ui/button";
import { PageHeader } from "../../shared/ui/PageHeader";
import { SellerInfo } from "../../shared/ui/SellerInfo";
import { usePageTitle } from "../../shared/usePageTitle";
import { StoreList } from "../stores/StoreList";

export function ContactPage() {
  usePageTitle("Liên hệ và nơi bán");
  return (
    <>
      <PageHeader title="Liên hệ và nơi bán" lead="Chọn khu vực để tìm cửa hàng gần bạn." />
      <div className="container-page grid gap-12 pt-8 md:grid-cols-[1.6fr_1fr]">
      <div>
        <StoreList />
      </div>
      <section className="self-start rounded-lg border border-line bg-cream p-5">
        <h2 className="text-2xl">Hỏi về sản phẩm</h2>
        <p className="mt-3">Hotline tại Việt Nam, dùng cả Zalo:</p>
        <p className="mt-1 font-heading text-3xl tabular-nums">{site.phone.label}</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <a href={site.phone.href} className={button.primary}>
            Gọi ngay
          </a>
          <a href={site.zalo} className={button.outline}>
            Nhắn Zalo
          </a>
        </div>
        <SellerInfo className="mt-6" />
      </section>
      </div>
    </>
  );
}
