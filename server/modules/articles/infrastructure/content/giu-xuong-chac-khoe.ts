import type { StoredArticle } from "../../application/ports";

export const giuXuongChacKhoe: StoredArticle = {
  slug: "giu-xuong-chac-khoe",
  topic: "suc-khoe",
  title: "Giữ xương chắc khỏe và phòng té ngã",
  summary: "Canxi, vitamin D, tập sức mạnh và một ngôi nhà an toàn giúp giảm nguy cơ gãy xương khi lớn tuổi.",
  image: "/images/articles/giu-xuong-chac-khoe.webp",
  updatedAt: "2026-12-24",
  legacySlugs: [
    "doi-pho-voi-benh-loang-xuong-va-thoai-hoa-sun-khop",
  ],
  sources: [
    { name: "NIAMS: Loãng xương", url: "https://www.niams.nih.gov/health-topics/osteoporosis/diagnosis-treatment-and-steps-to-take" },
  ],
  body: `
Loãng xương thường không gây đau cho tới khi gãy xương. Vì vậy, việc giữ xương cần bắt đầu sớm.

## Ăn gì cho xương

- **Canxi:** sữa và chế phẩm từ sữa, rau lá xanh đậm, đậu phụ hoặc sữa đậu nành bổ sung canxi, cá nhỏ ăn cả xương.
- **Vitamin D:** cá béo, lòng đỏ trứng, thực phẩm bổ sung vitamin D và ánh nắng.
- Hỏi bác sĩ trước khi uống viên bổ sung, vì liều phù hợp tùy từng người.

Người không uống được sữa vẫn có thể lấy canxi từ các nguồn khác. Sữa không làm hại xương như một số lời đồn.

## Tập luyện

Bài tập sức mạnh và kháng lực rất có ích. Người đã bị loãng xương nên tránh động tác va chạm mạnh và hỏi bác sĩ hoặc kỹ thuật viên vật lý trị liệu trước khi tập.

## Phòng té ngã tại nhà

- Dọn dây điện, đồ đạc trên lối đi và cố định thảm.
- Lắp tay vịn trong nhà tắm, đèn ngủ ở hành lang.
- Đi giày dép vừa chân, đế chống trượt.
- Kiểm tra mắt định kỳ.

## Thói quen nên bỏ

Không hút thuốc và hạn chế rượu bia.

## Ai nên đo mật độ xương?

Đo DXA ở hông và cột sống là cách đáng tin cậy để chẩn đoán, nhanh và không đau. Hãy hỏi bác sĩ nếu bạn đã mãn kinh, lớn tuổi, từng gãy xương do va chạm nhẹ hoặc dùng corticoid dài ngày.
`.trim(),
};
