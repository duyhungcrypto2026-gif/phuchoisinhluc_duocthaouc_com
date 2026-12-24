import type { StoredArticle } from "../../application/ports";

export const traMu: StoredArticle = {
  slug: "tra-mu",
  topic: "nguyen-lieu",
  title: "Trà Mu: thành phần, cách pha và ai cần thận trọng",
  summary: "Trà Mu phối nhiều loại thảo mộc như quế, gừng, cam thảo. Tìm hiểu hương vị, cách pha và lưu ý trước khi uống.",
  image: "/images/articles/tra-thao-moc.webp",
  updatedAt: "2026-12-24",
  legacySlugs: [
    "su-ket-hop-hoan-hao-cua-16-loai-thao-moc-tra-mu",
  ],
  sources: [
    { name: "NCCIH: Rễ cam thảo", url: "https://www.nccih.nih.gov/health/licorice-root" },
    { name: "NCCIH: Nhân sâm", url: "https://www.nccih.nih.gov/health/asian-ginseng" },
  ],
  body: `
Trà Mu là loại trà phối từ nhiều thảo mộc, quen thuộc trong bếp thực dưỡng. Trà thơm mùi quế, gừng và có vị ngọt nhẹ của cam thảo. Đây là thức uống, không phải thuốc.

## Có gì trong trà

Tùy loại, trà Mu có 8 hoặc 16 thành phần. Loại 16 vị thường có vỏ quýt, phục linh, thược dược, bạch truật, quế, đương quy hoặc bạch chỉ, cam thảo, gừng, địa hoàng, nhân sâm và đinh hương.

Công thức mỗi hãng khác nhau. Hãy đọc nhãn trên hộp bạn mua, nhất là khi bạn dị ứng hoặc đang dùng thuốc.

## Cách pha

- Cho một túi trà vào khoảng 200 đến 250 ml nước sôi.
- Ủ hoặc đun nhỏ lửa 5 đến 10 phút, tùy thích đậm hay nhạt.
- Uống ấm. Có thể thêm lát gừng hoặc vỏ cam.

## Ai nên hỏi bác sĩ trước

- **Người tăng huyết áp, bệnh tim hoặc bệnh thận.** Cam thảo có chất glycyrrhizin, có thể gây hại cho nhóm này dù dùng ít.
- **Người mang thai hoặc cho con bú.** Cam thảo và nhân sâm đều không được khuyên dùng tùy tiện trong giai đoạn này.
- **Người dùng thuốc chống đông, thuốc tiểu đường hoặc corticoid.** Thảo mộc có thể tương tác với thuốc.
- **Trẻ em.** Không nên cho uống thường xuyên khi chưa hỏi bác sĩ.

Ngưng uống và đi khám nếu bạn bị nổi mẩn, hồi hộp, phù hoặc đau đầu sau khi dùng.
`.trim(),
};
