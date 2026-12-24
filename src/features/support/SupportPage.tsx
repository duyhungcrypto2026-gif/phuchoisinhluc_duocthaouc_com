import { useEffect } from "react";
import { Link, useLocation } from "react-router";
import { site } from "../../../shared/site";
import { SellerInfo } from "../../shared/ui/SellerInfo";
import { usePageTitle } from "../../shared/usePageTitle";

const link = "text-forest underline underline-offset-4";

export function SupportPage() {
  usePageTitle("Hướng dẫn mua hàng");
  const { hash } = useLocation();
  // Trang tải sau nên trình duyệt chưa tự cuộn tới mục trong link.
  useEffect(() => document.getElementById(hash.slice(1))?.scrollIntoView(), [hash]);
  return (
    <div className="container-page max-w-[45rem] pt-6 text-lg leading-relaxed md:pt-10 [&_h2]:mt-10 [&_h2]:text-2xl [&_p]:mt-3">
      <h1 className="text-3xl md:text-4xl">Hướng dẫn mua hàng</h1>

      <h2 id="dat-hang">Cách đặt hàng</h2>
      <ol className="mt-3 list-decimal space-y-2 pl-6">
        <li>Chọn sản phẩm rồi bấm Mua ngay, hoặc thêm nhiều món vào giỏ.</li>
        <li>Điền họ tên, số điện thoại và địa chỉ, rồi gửi đơn. Bạn chưa cần thanh toán ở bước này.</li>
        <li>{site.confirmation}</li>
        <li>
          Xem tình trạng đơn ở trang{" "}
          <Link to="/tra-cuu-don" className={link}>
            Tra cứu đơn hàng
          </Link>
          .
        </li>
      </ol>
      <p>
        Bạn cũng có thể đặt qua{" "}
        <a href={site.zalo} className={link}>
          Zalo
        </a>{" "}
        hoặc gọi{" "}
        <a href={site.phone.href} className={link}>
          {site.phone.label}
        </a>
        .
      </p>

      {site.policies && (
        <>
          <h2 id="giao-hang">Giao hàng</h2>
          <p className="whitespace-pre-line">{site.policies.shipping}</p>
          <h2 id="doi-tra">Đổi trả và hoàn tiền</h2>
          <p className="whitespace-pre-line">{site.policies.returns}</p>
        </>
      )}

      <h2 id="ho-tro">Khi đơn hàng có vấn đề</h2>
      <p>
        Gọi {site.phone.label} hoặc nhắn Zalo, kèm mã đơn và ảnh chụp sản phẩm nếu có. Muốn đổi địa chỉ hay huỷ đơn, hãy báo trước khi đơn chuyển sang Đang giao.
      </p>

      <h2 id="thong-tin-ca-nhan">Thông tin cá nhân</h2>
      <p>Khi đặt hàng, trang lưu họ tên, số điện thoại, địa chỉ, ghi chú và danh sách sản phẩm để cửa hàng xác nhận và giao đơn. Dữ liệu được lưu trên hạ tầng của Cloudflare.</p>
      <p>Giỏ hàng chỉ lưu trong trình duyệt của bạn. Trang này không cài mã quảng cáo hay mã theo dõi của bên thứ ba.</p>
      <p>Muốn xem, sửa hoặc xoá thông tin đã gửi, hãy liên hệ cửa hàng theo số ở trên.</p>

      <h2 id="luu-y">Trước khi dùng sản phẩm</h2>
      <p>{site.healthNotice} Đọc kỹ thành phần nếu bạn dễ dị ứng. Người mang thai, trẻ em, người có bệnh nền hoặc đang dùng thuốc nên hỏi bác sĩ trước.</p>

      {site.seller && (
        <>
          <h2 id="nguoi-ban">Thông tin người bán</h2>
          <SellerInfo className="mt-3" />
        </>
      )}
    </div>
  );
}
