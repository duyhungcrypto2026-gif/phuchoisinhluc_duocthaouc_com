import type { StoredArticle } from "../../application/ports";

export const gauVaRungToc: StoredArticle = {
  slug: "gau-va-rung-toc",
  topic: "suc-khoe",
  title: "Gàu và rụng tóc: chăm sóc đúng cách",
  summary: "Cách dùng dầu gội trị gàu, chăm tóc nhẹ nhàng, ăn đủ chất và khi nào nên khám da liễu.",
  image: "/images/articles/gau-va-rung-toc.webp",
  updatedAt: "2026-12-24",
  legacySlugs: [
    "tri-gau-va-rung-toc",
  ],
  sources: [
    { name: "Hội Da liễu Hoa Kỳ: Xử lý gàu", url: "https://www.aad.org/public/diseases/hair-and-scalp-problems/dandruff-how-to-treat" },
    { name: "Hội Da liễu Hoa Kỳ: Rụng tóc", url: "https://www.aad.org/public/diseases/hair-loss/treatment/tips" },
  ],
  body: `
Gàu và rụng tóc rất phổ biến, có nhiều nguyên nhân khác nhau. Vị trí rụng tóc không cho biết bạn đã ăn nhiều đường hay nhiều thịt.

## Khi có gàu

- Chọn dầu gội có một trong các hoạt chất: kẽm pyrithione, ketoconazole, selenium sulfide, axit salicylic, lưu huỳnh hoặc hắc ín than đá.
- Đọc hướng dẫn. Một số loại cần để trên da đầu 5 đến 10 phút rồi mới xả.
- Nếu một loại không hợp, đổi sang loại có hoạt chất khác.

## Khi tóc rụng

- Gội bằng dầu gội dịu nhẹ và dùng dầu xả.
- Lau tóc nhẹ, để máy sấy ở mức nhiệt thấp.
- Tránh buộc quá chặt, tẩy, uốn, duỗi liên tục.
- Bỏ thuốc lá.

## Ăn đủ chất

Tóc cần đạm và sắt. Nhịn ăn hoặc giảm cân quá nhanh có thể làm rụng tóc. Đừng tự uống nhiều viên bổ sung, vì thừa vitamin A, vitamin E hoặc selen cũng có thể gây rụng tóc.

Tránh bôi gừng, chanh, dầu nóng hoặc hỗn hợp tự pha lên da đầu đang trầy xước.

## Gặp bác sĩ da liễu khi

- Tóc rụng thành mảng tròn hoặc rụng nhiều đột ngột.
- Da đầu đỏ, đau, đóng vảy dày hoặc chảy dịch.
- Gàu không đỡ sau vài tuần dùng dầu gội phù hợp.
- Rụng tóc kèm mệt, thay đổi cân nặng hoặc rối loạn kinh nguyệt.
`.trim(),
};
