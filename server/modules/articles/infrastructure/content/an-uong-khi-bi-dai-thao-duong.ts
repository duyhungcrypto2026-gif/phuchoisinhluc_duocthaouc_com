import type { StoredArticle } from "../../application/ports";

export const anUongKhiBiDaiThaoDuong: StoredArticle = {
  slug: "an-uong-khi-bi-dai-thao-duong",
  topic: "suc-khoe",
  title: "Ăn uống khi sống chung với đái tháo đường",
  summary: "Cách chọn tinh bột, chia bữa ăn và theo dõi đường huyết. Không tự giảm hoặc ngừng insulin và thuốc.",
  image: "/images/articles/an-uong-khi-bi-dai-thao-duong.webp",
  updatedAt: "2026-12-24",
  legacySlugs: [
    "chua-benh-tieu-duong-voi-thuc-duong-hien-dai-phan-1",
    "chua-benh-tieu-duong-voi-thuc-duong-hien-dai-phan-2",
    "chua-benh-tieu-duong-voi-thuc-duong-hien-dai-phan-3",
    "thuc-duong-co-tac-dung-nhu-nao-voi-nguoi-mac-benh-tieu-duong",
    "lam-sao-de-chua-benh-tieu-duong",
  ],
  sources: [
    { name: "Tổ chức Y tế Thế giới: Đái tháo đường", url: "https://www.who.int/news-room/fact-sheets/detail/diabetes" },
    { name: "Tổ chức Y tế Thế giới: Chế độ ăn lành mạnh", url: "https://www.who.int/news-room/fact-sheets/detail/healthy-diet" },
  ],
  body: `
Ăn uống hợp lý là một phần của việc điều trị đái tháo đường, đi cùng vận động và thuốc. Không có món ăn hay thực phẩm bảo vệ sức khỏe nào thay được thuốc.

**Không tự giảm hoặc ngừng insulin hay thuốc.** Người bệnh típ 1 ngừng insulin có thể nguy hiểm tính mạng trong thời gian ngắn.

## Dấu hiệu nên đi kiểm tra

Khát nhiều, tiểu nhiều, mờ mắt, mệt và sụt cân không chủ ý. Đái tháo đường típ 2 có thể nhẹ và kéo dài nhiều năm trước khi được phát hiện, nên người có nguy cơ cần xét nghiệm định kỳ.

## Gợi ý cho bữa ăn

- Chọn tinh bột nhiều chất xơ như gạo lứt, yến mạch, đậu. Gạo lứt vẫn làm tăng đường huyết, nên vẫn cần tính lượng ăn.
- Dành nửa đĩa cho rau không chứa nhiều tinh bột.
- Ăn kèm đạm như cá, đậu phụ, trứng, thịt nạc.
- Tránh nước ngọt, trà sữa và nước ép nhiều đường.
- Ăn đúng giờ, không bỏ bữa nếu bạn dùng insulin hoặc thuốc có thể gây hạ đường huyết.

## Nhận biết hạ đường huyết

Run, vã mồ hôi, đói cồn cào, lơ mơ là dấu hiệu cần xử trí ngay. Nếu người bệnh còn tỉnh, cho dùng đường hoặc nước ngọt theo hướng dẫn của bác sĩ. Nếu lơ mơ hoặc bất tỉnh, gọi 115 và không cho ăn uống.

## Theo dõi lâu dài

Đái tháo đường có thể ảnh hưởng tới tim, thận, mắt và bàn chân. Hãy khám định kỳ, kiểm tra bàn chân mỗi ngày và vận động ít nhất 150 phút mỗi tuần nếu bác sĩ cho phép.

Trước khi đổi chế độ ăn, hãy trao đổi với bác sĩ để điều chỉnh liều thuốc cho phù hợp.
`.trim(),
};
