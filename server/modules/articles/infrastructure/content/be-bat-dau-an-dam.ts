import type { StoredArticle } from "../../application/ports";

export const beBatDauAnDam: StoredArticle = {
  slug: "be-bat-dau-an-dam",
  topic: "gia-dinh",
  title: "Bé bắt đầu ăn dặm: khi nào và ăn gì?",
  summary: "Mốc 6 tháng, số bữa theo tuổi, những món chưa được cho bé ăn và cách phòng hóc nghẹn.",
  image: "/images/articles/be-bat-dau-an-dam.webp",
  updatedAt: "2026-12-25",
  legacySlugs: [],
  sources: [
    { name: "Tổ chức Y tế Thế giới: Nuôi dưỡng trẻ nhỏ", url: "https://www.who.int/news-room/fact-sheets/detail/infant-and-young-child-feeding" },
    { name: "Trung tâm Kiểm soát và Phòng ngừa Dịch bệnh Hoa Kỳ: Thực phẩm cần tránh hoặc hạn chế cho trẻ", url: "https://www.cdc.gov/infant-toddler-nutrition/foods-and-drinks/foods-and-drinks-to-avoid-or-limit.html" },
    { name: "Trung tâm Kiểm soát và Phòng ngừa Dịch bệnh Hoa Kỳ: Nguy cơ hóc nghẹn", url: "https://www.cdc.gov/infant-toddler-nutrition/foods-and-drinks/choking-hazards.html" },
  ],
  body: `
Bé nên bắt đầu ăn dặm khi khoảng 6 tháng tuổi, và tiếp tục bú mẹ đến 2 tuổi hoặc lâu hơn. Ăn dặm quá sớm hoặc quá muộn đều có thể khiến bé chậm lớn.

## Số bữa theo tuổi

- **6 đến 8 tháng:** 2 đến 3 bữa mỗi ngày.
- **9 đến 23 tháng:** 3 đến 4 bữa mỗi ngày.
- Thêm 1 đến 2 bữa phụ khi bé cần.

Bắt đầu với lượng nhỏ, rồi tăng dần lượng, độ đặc và số loại món.

## Bát bột, bát cháo nên có gì

- Gạo, kê, yến mạch, khoai hoặc bí nghiền.
- Thịt, cá, trứng nấu chín kỹ. Từ 6 tháng, bé cần những món này để có đủ sắt và đạm.
- Rau, trái cây mềm nghiền nhuyễn.
- **Không thêm muối, nước mắm hay đường.**

Chế độ ăn chỉ có ngũ cốc hoặc thuần chay nghiêm ngặt có nguy cơ thiếu chất cho bé. Hãy hỏi bác sĩ nhi nếu gia đình ăn chay.

## Chưa được cho bé dưới 1 tuổi

- **Mật ong**, kể cả một chút trong nước hay cháo. Mật ong có thể gây ngộ độc botulinum ở trẻ nhỏ.
- **Sữa bò** làm thức uống chính.
- **Nước ép trái cây.**
- Sữa, phô mai chưa tiệt trùng.
- Đồ ăn, thức uống có đường hoặc nhiều muối.

## Phòng hóc nghẹn

- Tránh hạt nguyên, nho và cà chua bi để nguyên, bắp rang, kẹo cứng, xúc xích cắt khoanh, miếng cà rốt hoặc táo sống cứng.
- Cắt nhỏ, nấu mềm, nghiền phù hợp với khả năng của bé.
- Cho bé ngồi thẳng khi ăn, không vừa ăn vừa bò, chơi hoặc ngồi xe.
- Luôn có người lớn ngồi cạnh.

## Để bé tự nhiên

Hãy quan sát lúc bé đói và lúc bé no. Bé quay đi, ngậm miệng là đã đủ. Không ép ăn, không mở điện thoại để dỗ. Món mới có thể cần thử nhiều lần.

## Khi nào cần gặp bác sĩ

- Nổi mề đay, sưng môi, nôn nhiều hoặc khó thở sau khi ăn món mới. Khó thở thì gọi 115 ngay.
- Bé chậm tăng cân, từ chối ăn kéo dài.
- Tiêu chảy, sốt hoặc tiểu ít.
- Bé sinh non hoặc có bệnh từ trước, để được hướng dẫn riêng.
`.trim(),
};
