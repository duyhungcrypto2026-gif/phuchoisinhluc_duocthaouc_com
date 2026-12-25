import type { StoredArticle } from "../../application/ports";

export const nhanBietDotQuy: StoredArticle = {
  slug: "nhan-biet-dot-quy",
  topic: "suc-khoe",
  title: "Nhận biết đột quỵ và việc cần làm ngay",
  summary: "Méo miệng, yếu tay chân, nói khó xuất hiện đột ngột: gọi 115 ngay. Những việc nên và không nên làm khi chờ cấp cứu.",
  image: "/images/articles/nhan-biet-dot-quy.webp",
  updatedAt: "2026-12-24",
  legacySlugs: [
    "nguoi-viec-kinh-nghiem-cap-cuu-dot-quy",
    "cardiozest-cuu-song-benh-nhan-dot-quy-tai-bien",
  ],
  sources: [
    { name: "Tổ chức Y tế Thế giới: Bệnh tim mạch", url: "https://www.who.int/news-room/fact-sheets/detail/cardiovascular-diseases-(cvds)" },
    { name: "VnExpress: Làm gì khi có người đột quỵ", url: "https://vnexpress.net/lam-gi-khi-co-nguoi-dot-quy-4938464.html" },
  ],
  body: `
Đột quỵ là cấp cứu. Khi nghi ngờ, hãy gọi 115 ngay, kể cả khi triệu chứng đã giảm. Mỗi phút chậm trễ làm não tổn thương thêm.

## Dấu hiệu xuất hiện đột ngột

- Một bên mặt xệ xuống hoặc tê.
- Yếu, tê một tay hoặc một chân, thường ở một bên người.
- Nói khó, nói lắp hoặc không hiểu lời người khác.
- Nhìn mờ hoặc mất thị lực.
- Chóng mặt, mất thăng bằng, đi loạng choạng.
- Đau đầu dữ dội không rõ lý do.

## Nên làm

- Gọi 115 và nói rõ nghi đột quỵ.
- Ghi lại thời điểm cuối cùng người bệnh còn bình thường. Bác sĩ cần thông tin này để chọn cách điều trị.
- Để người bệnh nằm nghiêng nếu nôn hoặc lơ mơ, nới lỏng quần áo.
- Mang theo danh sách thuốc đang dùng.
- Nếu người bệnh không thở, làm theo hướng dẫn hồi sức của nhân viên 115.

## Không nên làm

- Không cho ăn, uống hoặc nhét bất cứ thứ gì vào miệng, kể cả thuốc, viên thảo dược hay nước chanh. Người bệnh có thể bị sặc.
- Không chích máu đầu ngón tay, cạo gió hoặc châm cứu.
- Không chờ xem có tự hết không.
- Không tự cho uống thuốc hạ huyết áp hoặc aspirin.

## Giảm nguy cơ

Kiểm soát huyết áp, đường huyết và mỡ máu theo chỉ định của bác sĩ. Bỏ thuốc lá, bớt muối, hạn chế rượu bia và vận động đều.
`.trim(),
};
