import type { StoredArticle } from "../../application/ports";

export const chamSocDaMun: StoredArticle = {
  slug: "cham-soc-da-mun",
  topic: "suc-khoe",
  title: "Chăm sóc da mụn: ăn uống và thói quen",
  summary: "Khoa học biết gì về đường, sữa và mụn, cách chăm da dịu nhẹ và khi nào nên gặp bác sĩ da liễu.",
  image: "/images/articles/cham-soc-da-mun.webp",
  updatedAt: "2026-12-24",
  legacySlugs: [
    "cach-chua-mun",
  ],
  sources: [
    { name: "Hội Da liễu Hoa Kỳ: Chế độ ăn và mụn", url: "https://www.aad.org/public/diseases/acne-and-rosacea/can-the-right-diet-get-rid-of-acne" },
  ],
  body: `
Mụn xuất hiện khi lỗ chân lông bị bít bởi dầu và tế bào chết, thường gặp ở tuổi dậy thì nhưng người lớn cũng bị. Mụn không phải do bạn ở bẩn.

## Ăn uống có liên quan không?

- Một số nghiên cứu nhỏ cho thấy bớt đồ ngọt và tinh bột tinh chế có thể giúp giảm mụn, nhưng kết quả chưa thống nhất.
- Vài nghiên cứu thấy uống nhiều sữa bò có liên quan tới mụn. Nguyên nhân chưa rõ.
- Mỗi người mỗi khác. Hãy ghi lại món ăn và tình trạng da trong vài tuần để tự nhận ra.

Chỉ thay đổi chế độ ăn thường không đủ để hết mụn. Da vẫn cần được chăm sóc và dùng thuốc phù hợp.

## Chăm da mỗi ngày

- Rửa mặt dịu nhẹ hai lần mỗi ngày và sau khi ra mồ hôi.
- Chọn kem dưỡng, kem chống nắng ghi không gây bít lỗ chân lông.
- Không nặn, không chà xát mạnh.
- Gội đầu đều nếu tóc dầu, thay vỏ gối thường xuyên.

## Cẩn thận với kem trộn

Kem không nhãn mác, hứa trắng da hoặc hết mụn trong vài ngày có thể chứa corticoid. Da có thể mỏng, đỏ và nổi mụn nặng hơn khi ngưng.

## Gặp bác sĩ da liễu khi

- Mụn sưng đau, có nang hoặc để lại sẹo.
- Dùng sản phẩm không kê đơn khoảng hai đến ba tháng mà không đỡ.
- Mụn khiến bạn buồn hoặc ngại gặp người khác.

Người mang thai hoặc dự định có thai cần báo cho bác sĩ, vì một số thuốc trị mụn gây hại cho thai nhi.
`.trim(),
};
