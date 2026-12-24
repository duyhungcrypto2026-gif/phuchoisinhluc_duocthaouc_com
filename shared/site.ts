/**
 * false: trang chia sẻ kiến thức và giới thiệu sản phẩm. Giá, giỏ hàng, đặt hàng và tra cứu đơn đều tắt, khách mua qua danh sách nơi bán.
 * true: bật lại bán hàng trực tiếp.
 */
export const SHOP_ENABLED: boolean = false;

type Seller = { name: string; address: string; taxCode: string };
type Policies = { shipping: string; returns: string };

export const site = {
  name: "Phục Hồi Sinh Lực",
  title: "Phục Hồi Sinh Lực | Kiến thức và sản phẩm dưỡng sinh",
  description: "Kiến thức ăn uống, cách chọn nguyên liệu và thông tin về trà, gia vị Nhật, ngũ cốc, thực phẩm dưỡng sinh.",
  phone: { label: "0935 915 291", href: "tel:0935915291" },
  zalo: "https://zalo.me/0935915291",
  shopee: "https://shopee.vn/phuchoisinhluc",
  facebook: "https://www.facebook.com/phuchoisinhluc",
  youtube: "https://www.youtube.com/channel/UCg38zU2ttq_n-ujcjSCKW7g",
  brochure: "https://drive.google.com/file/d/1NdjYgmo9vV5CcR6HEtoZ9PfEc9ZnIo9F/view?usp=sharing",
  articleNotice: "Bài viết cung cấp thông tin chung, không thay thế việc khám và chỉ định của bác sĩ. Không tự ngừng thuốc đang dùng.",
  videoNotice: "Video giới thiệu cách nấu, không thay lời khuyên của bác sĩ. Khi bạn bấm phát, video được tải từ YouTube.",
  /** Điền khi có thông tin thật. Còn null thì các trang không hiện mục này. */
  seller: null as Seller | null,
  policies: null as Policies | null,
  assurances: ["Chưa cần thanh toán khi đặt", "Cửa hàng gọi xác nhận trước khi giao", "Tra cứu đơn bằng mã và số điện thoại"],
  confirmation: "Cửa hàng sẽ gọi cho bạn để xác nhận đơn, phí giao hàng và cách thanh toán.",
  healthNotice: "Sản phẩm này không phải là thuốc, không có tác dụng thay thế thuốc chữa bệnh.",
};

export const home = {
  hero: {
    title: "Kiến tạo sức khỏe, sắc đẹp và hạnh phúc",
    image: "/images/hero-canh-rau-cu.webp",
    imageAlt: "Tách canh rau củ nóng bên củ cải trắng, cà rốt, ngưu bàng và nấm đông cô",
  },
};
