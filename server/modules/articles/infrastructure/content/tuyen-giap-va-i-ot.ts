import type { StoredArticle } from "../../application/ports";

export const tuyenGiapVaIOt: StoredArticle = {
  slug: "tuyen-giap-va-i-ot",
  topic: "suc-khoe",
  title: "Tuyến giáp và i-ốt trong bữa ăn",
  summary: "Dấu hiệu suy giáp, cường giáp và vì sao người có bệnh tuyến giáp cần hỏi bác sĩ trước khi ăn nhiều rong biển.",
  image: "/images/articles/tuyen-giap-va-i-ot.webp",
  updatedAt: "2026-12-24",
  legacySlugs: [
    "tuyen-giap-tuyen-noi-tiet-quan-trong",
  ],
  sources: [
    { name: "NIDDK: Bệnh Hashimoto", url: "https://www.niddk.nih.gov/health-information/endocrine-diseases/hashimotos-disease" },
    { name: "NIDDK: Cường giáp", url: "https://www.niddk.nih.gov/health-information/endocrine-diseases/hyperthyroidism" },
  ],
  body: `
Tuyến giáp nằm trước cổ, tạo hormone điều hòa cách cơ thể dùng năng lượng. Cơ thể cần i-ốt để làm hormone này, nhưng thiếu hay thừa i-ốt đều có thể gây rắc rối.

## Khi tuyến giáp hoạt động kém

Mệt, tăng cân, sợ lạnh, táo bón, da khô, tóc thưa, nhịp tim chậm hoặc kinh nguyệt không đều.

## Khi tuyến giáp hoạt động quá mức

Sụt cân, hồi hộp, run tay, sợ nóng, khó ngủ hoặc dễ cáu.

Những dấu hiệu này giống nhiều bệnh khác. Xét nghiệm máu mới cho biết rõ.

## I-ốt trong bữa ăn

- Với người khỏe mạnh, muối i-ốt, cá, trứng và sữa là nguồn i-ốt quen thuộc.
- Rong biển, nhất là phổ tai, có thể chứa rất nhiều i-ốt. Không nên ăn lượng lớn mỗi ngày.
- Người bị Hashimoto hoặc bệnh tuyến giáp khác cần hỏi bác sĩ, vì nhiều i-ốt có thể gây hoặc làm nặng thêm suy giáp và cường giáp.
- Người mang thai cần đủ i-ốt. Hãy hỏi bác sĩ về lượng phù hợp.

## Khi đang uống thuốc

Levothyroxine thường uống buổi sáng, trước bữa ăn đầu tiên 30 đến 60 phút. Cà phê đậm, đậu nành và viên bổ sung sắt hoặc canxi có thể làm giảm hấp thu thuốc. Không tự đổi liều hoặc ngừng thuốc.

Đắp khoai tây, bắp cải hay cao dán lên cổ không điều trị được bệnh tuyến giáp.

## Đi khám khi

Có khối ở cổ, khàn tiếng kéo dài, nuốt vướng hoặc các dấu hiệu nêu trên. Khó thở hoặc nhịp tim rất nhanh cần được khám ngay.
`.trim(),
};
