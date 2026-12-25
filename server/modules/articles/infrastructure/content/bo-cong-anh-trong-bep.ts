import type { StoredArticle } from "../../application/ports";

export const boCongAnhTrongBep: StoredArticle = {
  slug: "bo-cong-anh-trong-bep",
  topic: "nguyen-lieu",
  title: "Bồ công anh trong bếp: cách ăn, cách pha trà",
  summary: "Lá bồ công anh có vị đắng nhẹ, dùng làm rau trộn, xào hoặc pha trà. Kèm những điều khoa học đã biết và chưa biết.",
  image: "/images/articles/bo-cong-anh-trong-bep.webp",
  updatedAt: "2026-12-24",
  legacySlugs: [
    "11-cong-dung-tuyet-voi-cua-bo-cong-anh",
    "bo-cong-anh-loai-co-dai-chua-duoc-ung-thu",
  ],
  sources: [
    { name: "NCCIH: Bồ công anh", url: "https://www.nccih.nih.gov/health/dandelion" },
  ],
  body: `
Bồ công anh là loại rau dại vị đắng nhẹ. Lá non ăn được như rau, còn rễ thường được rang để pha trà.

## Cách ăn

- **Trộn gỏi:** lá non trộn với cà chua, hành tây, dầu mè và chanh.
- **Xào tỏi:** chần nhanh qua nước sôi cho bớt đắng rồi xào lửa lớn.
- **Nấu canh:** cho lá vào cuối cùng để giữ màu xanh.

## Pha trà rễ bồ công anh

Cho một đến hai thìa cà phê rễ rang vào 250 ml nước sôi, ủ khoảng 10 phút. Trà có vị đắng nhẹ, không có caffeine nếu chỉ gồm rễ bồ công anh.

## Khoa học nói gì?

Bồ công anh hay được truyền miệng với nhiều công dụng. Theo cơ quan nghiên cứu y học bổ sung NCCIH của Hoa Kỳ, hiện chưa có bằng chứng thuyết phục để dùng bồ công anh cho bất kỳ vấn đề sức khỏe nào. Các thử nghiệm trong ống nghiệm không có nghĩa là cây này chữa được ung thư ở người.

## Lưu ý an toàn

- Lượng dùng như thực phẩm được xem là có khả năng an toàn. Dùng nhiều hơn thì chưa rõ.
- Hỏi bác sĩ trước nếu bạn dùng thuốc chống đông, thuốc lợi tiểu hoặc thuốc tiểu đường.
- Thận trọng nếu bạn dị ứng với cúc hoặc cỏ phấn hương.
- Không hái cây ven đường hoặc nơi có thể đã phun thuốc.
`.trim(),
};
