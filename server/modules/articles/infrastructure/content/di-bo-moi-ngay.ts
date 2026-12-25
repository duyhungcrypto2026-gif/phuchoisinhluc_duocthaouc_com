import type { StoredArticle } from "../../application/ports";

export const diBoMoiNgay: StoredArticle = {
  slug: "di-bo-moi-ngay",
  topic: "loi-song",
  title: "Đi bộ mỗi ngày: bắt đầu từ mười phút",
  summary: "Người lớn cần khoảng 150 phút vận động vừa mỗi tuần. Kế hoạch bốn tuần cho người mới bắt đầu.",
  image: "/images/articles/di-bo-moi-ngay.webp",
  updatedAt: "2026-12-25",
  legacySlugs: [],
  sources: [
    { name: "Tổ chức Y tế Thế giới: Hoạt động thể lực", url: "https://www.who.int/news-room/fact-sheets/detail/physical-activity" },
  ],
  body: `
Người lớn nên vận động mức vừa ít nhất 150 phút mỗi tuần, tức khoảng 30 phút trong 5 ngày. Nếu chưa đạt, bạn cứ bắt đầu ít. Vận động bao nhiêu cũng tốt hơn không vận động.

## Thế nào là mức vừa?

Khi đi bộ nhanh, tim đập nhanh hơn, người ấm lên, bạn vẫn nói chuyện được nhưng khó hát. Đó là mức vừa.

## Kế hoạch bốn tuần

- **Tuần 1:** 10 phút mỗi ngày, đi chậm rồi nhanh dần.
- **Tuần 2:** 15 phút mỗi ngày.
- **Tuần 3:** 20 đến 25 phút, có vài đoạn đi nhanh.
- **Tuần 4:** 30 phút, ít nhất 5 ngày trong tuần.

Bạn có thể chia nhỏ thành ba lần 10 phút. Việc nhà, đi chợ, leo cầu thang và làm vườn cũng được tính.

## Đi cho đúng và an toàn

- Mang giày vừa chân, đế êm, không trơn.
- Lưng thẳng, vai thả lỏng, mắt nhìn phía trước.
- Khởi động vài phút đầu và đi chậm lại vài phút cuối.
- Trời nóng thì đi sáng sớm hoặc chiều muộn, mang theo nước.
- Đi buổi tối nên mặc áo sáng màu, chọn đường đủ đèn.

## Bớt ngồi lâu

Ngồi nhiều liên quan đến nguy cơ bệnh tim, đái tháo đường type 2 và một số bệnh ung thư. Sau mỗi 30 đến 60 phút ngồi, hãy đứng dậy đi lại một chút.

## Thêm bài tập cho cơ

Tập cơ có lợi cho mọi người. Mỗi tuần vài buổi, bạn có thể đứng lên ngồi xuống ghế, chống tay vào tường hoặc nhón gót.

## Giữ thói quen

- Đi cùng một giờ mỗi ngày.
- Rủ người thân cùng đi.
- Hôm nào bận, đi 5 phút vẫn hơn bỏ hẳn.

## Khi nào cần dừng và đi khám

Dừng lại và gọi 115 nếu đau tức ngực, khó thở nhiều, choáng ngất hoặc yếu một bên người. Người có bệnh tim, bệnh phổi, đau khớp nặng, mới mổ hoặc lâu ngày không vận động nên hỏi bác sĩ trước khi tập nhiều hơn.
`.trim(),
};
