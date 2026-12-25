import type { StoredArticle } from "../../application/ports";

export const batDauAnNguCocNguyenHat: StoredArticle = {
  slug: "bat-dau-an-ngu-coc-nguyen-hat",
  topic: "an-uong",
  title: "Bắt đầu ăn gạo lứt và ngũ cốc nguyên hạt",
  summary: "Cách chuyển dần từ gạo trắng sang ngũ cốc nguyên hạt, cách nấu cơm gạo lứt mềm và những thứ nên có sẵn trong bếp.",
  image: "/images/articles/bat-dau-an-ngu-coc-nguyen-hat.webp",
  updatedAt: "2026-12-24",
  legacySlugs: [
    "nhung-thuc-co-ban-nao-can-co-de-ap-dung-thuc-duong",
    "huong-dan-ap-dung-thuc-duong-hien-dai",
  ],
  sources: [
    { name: "Tổ chức Y tế Thế giới: Chế độ ăn lành mạnh", url: "https://www.who.int/news-room/fact-sheets/detail/healthy-diet" },
  ],
  body: `
Gạo lứt, yến mạch, kê hay kiều mạch còn giữ lớp cám và mầm nên có nhiều chất xơ hơn hạt đã xát trắng. Bạn không cần thay đổi toàn bộ bữa ăn trong một ngày. Đi chậm sẽ dễ theo lâu hơn.

## Chuyển dần trong vài tuần

- Tuần đầu, trộn một phần gạo lứt với ba phần gạo trắng.
- Khi đã quen vị và bụng dễ chịu, tăng dần phần gạo lứt.
- Mỗi tuần đổi thêm một loại hạt khác như yến mạch, kê, bắp hoặc đậu đỏ.
- Uống đủ nước. Tăng chất xơ quá nhanh có thể gây đầy bụng.

## Nấu cơm gạo lứt mềm

- Vo nhẹ, ngâm từ 4 đến 8 giờ, để trong tủ lạnh nếu trời nóng.
- Đong khoảng 1 phần gạo với 1,5 đến 2 phần nước, tùy loại gạo và nồi.
- Nấu xong, ủ thêm 15 phút rồi mới mở nắp.
- Cơm thừa để nguội nhanh, cất tủ lạnh và hâm thật nóng khi ăn lại.

## Bếp nên có gì

- Một đến hai loại ngũ cốc nguyên hạt và vài loại đậu khô.
- Rau theo mùa, ăn nhiều màu trong tuần.
- Nguồn đạm như đậu phụ, cá, trứng hoặc thịt nạc.
- Tương, miso và mơ muối để nêm. Những món này mặn, nên dùng ít và bớt muối ở món khác.

## Đừng chỉ ăn gạo lứt muối mè

Bữa ăn chỉ có một loại ngũ cốc và muối mè thiếu đạm, vitamin và khoáng chất nếu kéo dài. Hãy luôn có rau và một món giàu đạm đi cùng.

Trẻ nhỏ, người mang thai, người gầy yếu, người có bệnh thận hoặc bệnh tiêu hóa nên hỏi bác sĩ trước khi đổi chế độ ăn.
`.trim(),
};
