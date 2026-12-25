import type { StoredArticle } from "../../application/ports";

export const canhRauCuDuongSinh: StoredArticle = {
  slug: "canh-rau-cu-duong-sinh",
  topic: "vao-bep",
  title: "Canh rau củ dưỡng sinh nấu tại nhà",
  summary: "Cách nấu canh từ củ cải, cà rốt, ngưu bàng và nấm đông cô, cùng những hiểu lầm thường gặp về món canh này.",
  image: "/images/articles/canh-rau-cu-duong-sinh.webp",
  updatedAt: "2026-12-24",
  legacySlugs: [
    "canh-duong-sinh-dieu-ky",
  ],
  sources: [
    { name: "Tổ chức Y tế Thế giới: Chế độ ăn lành mạnh", url: "https://www.who.int/news-room/fact-sheets/detail/healthy-diet" },
  ],
  body: `
Canh dưỡng sinh là nước nấu từ rau củ, vị ngọt thanh và dễ uống. Bạn có thể tự nấu hoặc dùng loại bột hòa tan khi bận.

## Nguyên liệu cho 4 người

- 1 củ cải trắng cỡ vừa, giữ lá nếu có.
- 1 củ cà rốt.
- Nửa củ ngưu bàng.
- 3 đến 4 tai nấm đông cô khô.
- 2 lít nước.

## Cách nấu

- Rửa sạch rau củ, để nguyên vỏ nếu vỏ lành, cắt khúc lớn.
- Ngâm nấm cho mềm.
- Cho tất cả vào nồi, đun sôi rồi hạ nhỏ lửa khoảng một giờ.
- Uống nước và ăn cả phần rau củ để có chất xơ.
- Phần còn lại để nguội nhanh, cất tủ lạnh và dùng trong hai ngày.

## Hiểu lầm thường gặp

- **"Canh làm kiềm hóa máu."** Phổi và thận giữ độ pH của máu rất ổn định. Món ăn không làm thay đổi con số này.
- **"Uống canh thay thuốc."** Đây là món ăn. Canh không chữa gút, viêm gan, ung thư hay bất kỳ bệnh nào.
- **"Khó chịu khi mới uống là đang thải độc."** Đau bụng, nổi mẩn hay chóng mặt là lý do để ngưng và đi khám.

Người có bệnh thận hoặc phải hạn chế kali nên hỏi bác sĩ trước, vì nước rau củ có thể chứa nhiều kali.
`.trim(),
};
