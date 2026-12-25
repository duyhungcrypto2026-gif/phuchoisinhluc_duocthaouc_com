import type { StoredArticle } from "../../application/ports";

export const viKhuanHpDieuCanBiet: StoredArticle = {
  slug: "vi-khuan-hp-dieu-can-biet",
  topic: "suc-khoe",
  title: "Vi khuẩn HP: những điều cần biết",
  summary: "HP là gì, vì sao cần uống đủ thuốc theo đơn và cách hạn chế lây trong gia đình.",
  image: "/images/articles/vi-khuan-hp-dieu-can-biet.webp",
  updatedAt: "2026-12-24",
  legacySlugs: [
    "lieu-thuc-duong-co-chua-duoc-benh-nhiem-khuan-hp",
  ],
  sources: [
    { name: "NIDDK: Điều trị loét dạ dày tá tràng", url: "https://www.niddk.nih.gov/health-information/digestive-diseases/peptic-ulcers-stomach-ulcers/treatment" },
  ],
  body: `
Helicobacter pylori, thường gọi là HP, là vi khuẩn sống trong dạ dày. Nhiều người nhiễm mà không có triệu chứng. HP có thể gây viêm, loét dạ dày tá tràng và làm tăng nguy cơ ung thư dạ dày.

## Phát hiện bằng cách nào

Bác sĩ có thể dùng xét nghiệm hơi thở, xét nghiệm phân hoặc nội soi. Hãy báo cho bác sĩ biết các thuốc bạn đã uống gần đây, vì một số thuốc làm sai kết quả.

## Điều trị

Phác đồ thường phối hợp ít nhất hai loại kháng sinh với thuốc giảm tiết axit, đôi khi thêm bismuth.

- Uống đủ liều, đủ ngày. Thiếu liều hoặc nghỉ giữa chừng dễ làm vi khuẩn kháng thuốc.
- Nói với bác sĩ các kháng sinh bạn từng dùng.
- Kiểm tra lại ít nhất 4 tuần sau khi dùng xong kháng sinh.

Nước rau củ, bột canh hay thực phẩm có tính kiềm không diệt được HP trong dạ dày.

## Hạn chế lây trong nhà

- Rửa tay trước khi ăn và sau khi đi vệ sinh.
- Dùng đũa, muỗng riêng để gắp chung.
- Không mớm cơm cho trẻ.
- Ăn chín, uống sôi.

## Đi cấp cứu khi

Nôn ra máu, phân đen, đau bụng dữ dội đột ngột hoặc choáng ngất.
`.trim(),
};
