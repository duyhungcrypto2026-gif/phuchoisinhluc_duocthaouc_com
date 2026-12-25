import type { StoredArticle } from "../../application/ports";

export const phongNamMocNguCoc: StoredArticle = {
  slug: "phong-nam-moc-ngu-coc",
  topic: "an-toan",
  title: "Giữ gạo, đậu, lạc không bị mốc",
  summary: "Vì sao không nên cắt phần mốc để ăn tiếp, cách chọn và cất ngũ cốc trong thời tiết ẩm.",
  image: "/images/articles/phong-nam-moc-ngu-coc.webp",
  updatedAt: "2026-12-25",
  legacySlugs: [],
  sources: [
    { name: "Tổ chức Y tế Thế giới: Độc tố nấm mốc", url: "https://www.who.int/news-room/fact-sheets/detail/mycotoxins" },
  ],
  body: `
Thấy lạc, bắp, gạo hay đậu bị mốc thì nên bỏ. Một số loại nấm mốc tạo ra độc tố, và phần lớn các độc tố này bền, vẫn còn lại sau khi chế biến. Rửa, rang hay nấu chín không phải là cách an toàn để dùng lại.

## Vì sao đáng lo

Aflatoxin là nhóm độc tố nấm mốc được biết đến nhiều. Ăn phải lượng lớn có thể gây ngộ độc nặng, làm hại gan. Tiếp xúc lâu dài liên quan đến ung thư gan.

## Những thứ dễ mốc

- Lạc, bắp, gạo, lúa mì và các loại hạt.
- Trái cây sấy, nhất là quả sung khô.
- Gia vị khô như ớt, tiêu, nghệ, gừng.

Khí hậu nóng ẩm ở nước ta khiến nấm mốc phát triển nhanh.

## Khi mua

- Chọn hạt mới, nguyên, khô, màu đều. Hạt vỡ dễ mốc hơn.
- Ngửi thử. Mùi ẩm mốc là lý do để không mua.
- Mua lượng dùng trong vài tuần, không trữ quá lâu.

## Khi cất giữ

- Dùng hũ kín, sạch và khô. Đặt nơi thoáng mát, cách tường và sàn.
- Không múc bằng muỗng ướt.
- Ghi ngày mua lên hũ. Dùng hết hũ cũ rồi mới đổ hũ mới.
- Mùa nồm, cất hạt và bột vào ngăn mát hoặc ngăn đá trong túi kín.
- Kiểm tra mọt và mốc mỗi tuần.

## Khi phát hiện mốc

- Bỏ những hạt mốc, đổi màu hoặc nhăn nheo. Nếu mốc đã lan trong hũ, hãy bỏ cả hũ.
- Không ngửi sát hoặc sàng sảy chỗ mốc.
- Rửa hũ bằng nước nóng và xà phòng, phơi thật khô.
- Đừng tiếc mà cho vật nuôi ăn. Vật nuôi cũng có thể bị ngộ độc.

## Ăn đa dạng để giảm rủi ro

Đổi loại ngũ cốc và hạt trong tuần giúp giảm khả năng nạp nhiều một loại độc tố, đồng thời đủ chất hơn.

## Khi nào cần đi khám

Hãy đi khám ngay nếu sau khi ăn thực phẩm nghi mốc bạn nôn, đau bụng, vàng da hoặc mệt lả. Mang theo mẫu thực phẩm nếu còn.
`.trim(),
};
