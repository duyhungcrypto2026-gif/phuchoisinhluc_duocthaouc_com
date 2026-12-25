import type { StoredArticle } from "../../application/ports";

export const giamTraoNguocDaDay: StoredArticle = {
  slug: "giam-trao-nguoc-da-day",
  topic: "suc-khoe",
  title: "Giảm khó chịu vì trào ngược dạ dày",
  summary: "Ăn bữa nhỏ, không ăn sát giờ ngủ, kê cao đầu giường và biết khi nào cần gặp bác sĩ.",
  image: "/images/articles/giam-trao-nguoc-da-day.webp",
  updatedAt: "2026-12-24",
  legacySlugs: [
    "trao-nguoc-da-day-qua-de-de-giai-quyet",
  ],
  sources: [
    { name: "NHS: Ợ nóng và trào ngược", url: "https://www.nhs.uk/conditions/heartburn-and-acid-reflux/" },
  ],
  body: `
Trào ngược xảy ra khi axit từ dạ dày đi ngược lên thực quản, gây ợ nóng, ợ chua hoặc ho về đêm. Điều chỉnh sinh hoạt giúp nhiều người dễ chịu hơn.

## Nên làm

- Chia thành nhiều bữa nhỏ, ăn chậm và nhai kỹ.
- Ăn xong bữa cuối trước giờ ngủ 3 đến 4 giờ.
- Kê cao đầu giường 10 đến 20 cm. Kê chân giường, không chỉ chồng thêm gối.
- Giảm cân nếu đang thừa cân.
- Ghi lại món nào khiến bạn khó chịu rồi bớt món đó.

## Nên tránh

- Hút thuốc và uống nhiều rượu bia.
- Mặc đồ bó sát vùng bụng.
- Ăn đồ chua, cay hoặc nhiều dầu mỡ nếu chúng làm bạn khó chịu hơn. Mơ muối hay giấm cũng nằm trong nhóm này với một số người.
- Tự ý thay đổi thuốc bác sĩ đã kê.

## Gặp bác sĩ khi

- Ợ nóng gần như mỗi ngày.
- Đổi cách sinh hoạt và dùng thuốc không kê đơn mà không đỡ.
- Nuốt nghẹn, nôn thường xuyên hoặc sụt cân không rõ lý do.

## Đi cấp cứu khi

Nôn ra máu, đi ngoài phân đen hoặc đau ngực kèm khó thở, vã mồ hôi. Đau ngực do tim có thể bị nhầm với ợ nóng, nên đừng chờ.
`.trim(),
};
