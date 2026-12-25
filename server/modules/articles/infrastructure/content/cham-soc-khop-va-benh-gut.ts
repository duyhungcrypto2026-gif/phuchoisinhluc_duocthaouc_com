import type { StoredArticle } from "../../application/ports";

export const chamSocKhopVaBenhGut: StoredArticle = {
  slug: "cham-soc-khop-va-benh-gut",
  topic: "suc-khoe",
  title: "Chăm sóc khớp và ăn uống khi bị gút",
  summary: "Phân biệt thoái hóa khớp, viêm khớp dạng thấp và gút, những thói quen có ích và thực phẩm cần hạn chế.",
  image: "/images/articles/cham-soc-khop-va-benh-gut.webp",
  updatedAt: "2026-12-24",
  legacySlugs: [
    "chua-benh-dau-khop-viem-khop-thap-khop-va-thong-phong-phan-1",
    "chua-benh-dau-khop-viem-khop-thap-khop-va-thong-phong-phan-2",
    "chua-benh-dau-khop-viem-khop-thap-khop-va-thong-phong-phan-3",
    "cac-benh-khop-va-benh-gout-nen-chua-bang-thuc-duong",
    "khoi-thoai-hoa-khop-nghiem-trong-nho-thuc-duong-dung-cach",
  ],
  sources: [
    { name: "Tổ chức Y tế Thế giới: Thoái hóa khớp", url: "https://www.who.int/news-room/fact-sheets/detail/osteoarthritis" },
    { name: "CDC Hoa Kỳ: Bệnh gút", url: "https://www.cdc.gov/arthritis/gout/index.html" },
  ],
  body: `
Đau khớp có nhiều nguyên nhân và mỗi loại cần cách điều trị khác nhau. Khám sớm giúp bạn điều trị đúng và giữ được khớp.

## Ba tình trạng thường gặp

- **Thoái hóa khớp:** đau tăng khi vận động, cứng khớp ngắn sau khi nghỉ, hay gặp ở gối, háng và bàn tay.
- **Viêm khớp dạng thấp:** bệnh tự miễn, thường sưng đau nhiều khớp ở cả hai bên và cứng khớp buổi sáng kéo dài.
- **Gút:** đau dữ dội, thường ở một khớp như ngón chân cái, do tinh thể axit uric.

## Việc có ích hằng ngày

- Vận động đều với bài tập ít va chạm như đi bộ, bơi, đạp xe.
- Tập mạnh cơ quanh khớp theo hướng dẫn.
- Giảm cân nếu đang thừa cân để bớt tải lên khớp.
- Nghỉ khi khớp sưng nóng, tập lại khi đã đỡ.

## Ăn uống khi bị gút

- Hạn chế bia, rượu mạnh và đồ uống nhiều đường.
- Bớt thịt đỏ, nội tạng và một số hải sản như cá cơm, cá mòi, cá ngừ, vẹm, sò điệp.
- Uống đủ nước nếu bác sĩ không yêu cầu hạn chế.

Ăn uống giúp hỗ trợ nhưng thường không đủ để hạ axit uric. Nhiều người cần thuốc lâu dài. Đừng tự ngừng thuốc khi hết đau.

## Đi khám sớm khi

- Khớp sưng, nóng, đỏ hoặc đau dữ dội.
- Có sốt kèm đau khớp. Đây có thể là nhiễm trùng khớp và cần khám ngay.
- Cứng khớp buổi sáng kéo dài nhiều tuần.
- Đau khiến bạn không đi lại được.

Cẩn thận với thuốc nam, thuốc tễ không rõ nguồn gốc. Sản phẩm kém chất lượng có thể bị trộn corticoid hoặc thuốc giảm đau mà không ghi trên nhãn.
`.trim(),
};
