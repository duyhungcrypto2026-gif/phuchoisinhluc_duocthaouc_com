import type { StoredArticle } from "../../application/ports";

export const nghiNgoiVaPhucHoi: StoredArticle = {
  slug: "nghi-ngoi-va-phuc-hoi",
  topic: "loi-song",
  title: "Nghỉ ngơi và phục hồi theo tinh thần dưỡng âm",
  summary: "Dưỡng âm trong quan niệm phương Đông nhắc ta biết chậm lại. Đây là những thói quen ngủ, nghỉ và vận động có thể làm ngay.",
  image: "/images/articles/nghi-ngoi-va-phuc-hoi.webp",
  updatedAt: "2026-12-24",
  legacySlugs: [
    "nghe-thuat-duong-p1",
    "nghe-thuat-duong-p2",
  ],
  sources: [
    { name: "Tổ chức Y tế Thế giới: Vận động thể lực", url: "https://www.who.int/news-room/fact-sheets/detail/physical-activity" },
  ],
  body: `
Trong quan niệm phương Đông, dương gắn với hoạt động, âm gắn với nghỉ ngơi. Đây là cách nói truyền thống, không phải chẩn đoán y khoa. Dù vậy, lời nhắc biết dừng lại rất hợp với nhịp sống bận rộn.

## Ngủ đủ

- Đa số người lớn cần ít nhất 7 giờ mỗi đêm.
- Đi ngủ và thức dậy vào giờ cố định, kể cả cuối tuần.
- Để phòng tối, mát, yên tĩnh và cất điện thoại trước khi ngủ.
- Tránh cà phê từ buổi chiều nếu bạn khó ngủ.

## Nghỉ giữa giờ

- Cứ khoảng một giờ ngồi, đứng dậy đi lại vài phút.
- Hít thở chậm và sâu trong hai đến ba phút.
- Ăn trưa rời khỏi bàn làm việc.

## Vận động nhẹ mà đều

Đi bộ, yoga, thái cực quyền hoặc đạp xe đều được. Mục tiêu cho người lớn là ít nhất 150 phút vận động vừa sức mỗi tuần. Bắt đầu với 10 phút một lần cũng đã tốt hơn là không làm gì.

## Ăn uống nhẹ nhàng

Chọn món nấu mềm, đủ nước như canh, cháo, rau luộc khi bạn mệt. Hạn chế rượu bia vì chúng làm giấc ngủ chập chờn.

## Khi nghỉ mà vẫn mệt

Mệt kéo dài, đổ mồ hôi đêm, hồi hộp, sụt cân hoặc mất ngủ nhiều tuần cần được bác sĩ kiểm tra. Đừng tự gán cho mình là thiếu âm hay thiếu máu rồi tự mua thuốc.
`.trim(),
};
